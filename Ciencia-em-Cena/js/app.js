// Casca do app: rotas por hash, cabeçalho, ajustes e troca limpa de salas.

import { h, trocar } from "./nucleo/dom.js";
import { pref, definirPref, gaveta, situacao, guardaFunciona } from "./nucleo/progresso.js";
import { movimentoReduzido, aparelhoReduz, aoMudarAparelho, anunciar } from "./nucleo/acesso.js";
import * as audio from "./nucleo/audio.js";
import { acervo } from "./cenas/luz.js";
import { luzViva, luzCorre } from "./nucleo/luz-viva.js";
import { QUADRO_DA_ROTA } from "./cenas/quadros.js";

const ROTAS = {
  "": { titulo: "Foyer", carregar: () => import("./cenas/foyer.js") },
  partitura: { titulo: "Partitura da Reação", curto: "Partitura", cartela: ["I", "Se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas?"], carregar: () => import("./cenas/partitura.js") },
  danca: { titulo: "Dança do Equilíbrio", curto: "Dança", cartela: ["II", "Como as quantidades podem ficar constantes se as transformações continuam?"], carregar: () => import("./cenas/danca.js") },
  teatro: { titulo: "As Testemunhas do Frio", curto: "Testemunhas", cartela: ["III", "A colher de metal parece mais fria. Isso prova que ela está a uma temperatura mais baixa?"], carregar: () => import("./cenas/teatro.js") },
  epilogo: { titulo: "Epílogo", carregar: () => import("./cenas/epilogo.js") },
  caderno: { titulo: "Caderno da visita", carregar: () => import("./cenas/caderno.js") },
  sobre: { titulo: "Sobre a exposição", carregar: () => import("./cenas/sobre.js") },
};

const ATALHOS = [["Espaço", "tocar, pausar ou próxima fala"], ["R", "voltar ao início"], ["1 a 4", "mudar de parte"], ["M", "som"], ["F", "tela cheia"]];

const topo = document.getElementById("topo");
const palco = document.getElementById("conteudo");
let desmontar = null;
let vez = 0;
let ouvintes = new Set(); // cenas avisadas quando um ajuste muda

const rotuloAparelho = () => `Como no aparelho (${aparelhoReduz() ? "reduzido" : "completo"})`;
aoMudarAparelho(() => {
  marcarCorpo();
  const o = topo.querySelector("#aj-mov option");
  if (o) o.textContent = rotuloAparelho();
  fundo?.acertar();
  ouvintes.forEach((f) => f("movimento"));
});

const rotaAtual = () => location.hash.replace(/^#\/?/, "").split("?")[0];
/** Links de aula: #/danca?parte=coreografar abre direto na parte pedida. */
const parteDoLink = () => new URLSearchParams(location.hash.split("?")[1] ?? "").get("parte");

function cabecalho(rota) {
  const p = pref();
  const avisar = (o) => ouvintes.forEach((f) => f(o));
  const mudo = h("input", {
    type: "checkbox", id: "aj-mudo", marcado: p.mudo,
    onChange: (e) => { definirPref({ mudo: e.target.checked }); audio.atualizarVolume(); if (e.target.checked) audio.pararTudo(); avisar("som"); },
  });
  const ajustes = h("details", { class: "ajustes" },
    h("summary", {}, "Ajustes"),
    h("div", { class: "ajustes-painel" },
      h("label", { for: "aj-volume" }, "Volume"),
      h("input", {
        type: "range", id: "aj-volume", min: 0, max: 1, step: 0.05, valor: p.volume,
        onInput: (e) => { definirPref({ volume: Number(e.target.value) }); audio.atualizarVolume(); },
      }),
      h("label", { class: "linha" }, mudo, " Sem som"),
      h("label", { for: "aj-mov" }, "Movimento"),
      h("select", { id: "aj-mov", onChange: (e) => { definirPref({ movimento: e.target.value }); marcarCorpo(); fundo?.acertar(); avisar("movimento"); } },
        [["sistema", rotuloAparelho()], ["reduzido", "Reduzido"], ["completo", "Completo"]].map(([v, t]) =>
          h("option", { value: v, selected: p.movimento === v }, t))),
      h("label", { class: "linha" },
        h("input", { type: "checkbox", id: "aj-guiado", marcado: p.guiado, onChange: (e) => { 
          definirPref({ guiado: e.target.checked });
          renderizar({ foco: false }).then(() => {
            topo.querySelector(".ajustes").open = true; // mantém a pessoa onde estava
            topo.querySelector("#aj-guiado").focus();
          });
        } }),
        " Visita guiada"),
      h("p", { class: "dica" }, "A visita guiada explica as palavras e guarda as contas para depois."),
      h("label", { class: "linha" },
        h("input", { type: "checkbox", id: "aj-atalhos", marcado: p.atalhos, onChange: (e) => definirPref({ atalhos: e.target.checked }) }),
        " Atalhos de teclado"),
      h("p", { class: "dica atalhos" }, ATALHOS.map(([t, o]) => h("span", {}, h("kbd", {}, t), ` ${o}`)))));
  ajustes.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ajustes.open) { ajustes.open = false; ajustes.querySelector("summary").focus(); }
  });

  trocar(topo,
    h("a", { class: "marca", href: "#/", "aria-current": rota === "" ? "page" : null }, "Ciência em Cena"),
    h("nav", { class: "salas-nav", "aria-label": "Salas" },
      ["partitura", "danca", "teatro"].map((r) =>
        h("a", { href: `#/${r}`, "aria-current": rota === r ? "page" : null, class: situacao(r) === "concluida" ? "feita" : null },
          ROTAS[r].curto, situacao(r) === "concluida" && h("span", { class: "so-leitor" }, " (concluída)")))),
    h("a", { class: "caderno-link", href: "#/caderno", "aria-current": rota === "caderno" ? "page" : null }, "Caderno"),
    ajustes);
}

document.addEventListener("pointerdown", (e) => {
  const a = topo.querySelector(".ajustes");
  if (a?.open && !a.contains(e.target)) a.open = false;
});

function marcarCorpo() {
  document.documentElement.classList.toggle("quieto", movimentoReduzido());
  document.documentElement.classList.toggle("guiado", pref().guiado);
}

function rodape() {
  trocar(document.getElementById("rodape"),
    h("p", {}, "Ciência em Cena. Dados simulados para fins didáticos."),
    h("nav", { "aria-label": "Rodapé" },
      h("a", { href: "#/epilogo" }, "Epílogo"),
      h("a", { href: "#/sobre" }, "Sobre, fontes e limites"),
      h("a", { href: "../" }, "Central de Projetos")));
}

/** O quadro vivo da sala fica atrás de tudo e recua para a penumbra quando a página rola. */
let fundo = null;
function pintarFundo(rota) {
  fundo?.parar();
  fundo?.el.remove();
  const q = QUADRO_DA_ROTA[rota];
  fundo = q ? luzViva(q, { classe: "quadro-sala", escala: 0.4 }) : null;
  if (fundo) topo.before(fundo.el);
  recuar();
}
const recuar = () => fundo?.el.style.setProperty("--recuo", Math.min(1, window.scrollY / 360).toFixed(3));
window.addEventListener("scroll", recuar, { passive: true });

/**
 * Durante o corte o navegador mostra fotografias da página, e um toque cairia no vazio.
 * O primeiro toque encerra a animação e o clique vai para o que está debaixo do dedo.
 */
function naoPerderToques(corte) {
  const encerrar = () => corte.skipTransition();
  const repassar = async (e) => {
    if (e.target !== document.documentElement) return;
    for (let i = 0; i < 4; i++) {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("a, button, label, summary, input, .bailarino");
      if (el) { el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY })); return; }
      await new Promise((r) => requestAnimationFrame(r));
    }
  };
  window.addEventListener("pointerdown", encerrar, true);
  window.addEventListener("click", repassar, true);
  return () => {
    window.removeEventListener("pointerdown", encerrar, true);
    setTimeout(() => window.removeEventListener("click", repassar, true), 500); // o clique chega depois do toque que encerrou
  };
}

/**
 * Corte de cena: do foyer, a câmera entra pela porta e o quadro dela vira o fundo da sala.
 * Na volta, faz o caminho inverso. Sem movimento ou sem suporte, a troca é direta.
 */
async function cortar(de, para, trocarCena) {
  if (!document.startViewTransition || movimentoReduzido() || document.hidden) return trocarCena();
  const vao = () => document.querySelector(".saguao-fundos");
  const marcar = (el) => { if (el) el.style.viewTransitionName = "quadro"; };
  if (de === "foyer") marcar(vao());
  const corte = document.startViewTransition(() => {
    trocarCena();
    if (para === "foyer") marcar(vao());
  });
  corte.ready.catch(() => {}); // outra troca chegou antes: esta só perde a animação
  const soltar = naoPerderToques(corte);
  corte.finished.catch(() => {}).then(() => { const v = vao(); if (v) v.style.viewTransitionName = ""; soltar(); });
  await corte.updateCallbackDone;
}

/** A cartela anuncia a sala no escuro, enquanto o palco se monta atrás. Qualquer gesto apressa. */
let tirarCartela = () => {};
function anunciarSala(def) {
  tirarCartela();
  if (!def.cartela || movimentoReduzido() || document.hidden) return;
  const el = h("div", { class: "cartela", "aria-hidden": "true" }, h("span", {}, def.cartela[0]), h("strong", {}, def.titulo), h("em", {}, def.cartela[1]));
  const gestos = ["pointerdown", "keydown", "wheel"];
  const pressa = () => { el.classList.add("pressa"); setTimeout(tirarCartela, 480); };
  const fim = setTimeout(() => tirarCartela(), 3450);
  tirarCartela = () => { clearTimeout(fim); gestos.forEach((g) => window.removeEventListener(g, pressa, true)); el.remove(); tirarCartela = () => {}; };
  gestos.forEach((g) => window.addEventListener(g, pressa, { capture: true, passive: true }));
  document.body.append(el);
}

/** As luzes sobem uma vez a cada troca de sala; a classe sai sozinha. */
let fimDaEntrada = 0;
function entrarEmCena() {
  clearTimeout(fimDaEntrada);
  palco.classList.add("entrando");
  document.body.classList.toggle("tarjado", luzCorre() && document.body.dataset.rota !== "foyer");
  fimDaEntrada = setTimeout(() => { palco.classList.remove("entrando"); document.body.classList.remove("tarjado"); }, 1700);
}

async function renderizar({ foco = true } = {}) {
  const minha = ++vez;
  const rota = rotaAtual();
  const def = ROTAS[rota] ?? ROTAS[""];
  let modulo;
  try {
    modulo = await def.carregar();
  } catch (erro) {
    console.error(erro);
    if (minha === vez) trocar(palco, h("div", { class: "aviso-erro" }, h("h1", {}, "Esta sala não abriu"), h("p", {}, "Verifique a conexão e recarregue a página. O que você anotou continua guardado.")));
    return;
  }
  if (minha !== vez) return; // o visitante já foi para outra sala
  const trocarCena = () => { if (minha === vez) encenar(rota, def, modulo, foco); };
  const de = document.body.dataset.rota;
  const para = ROTAS[rota] ? rota || "foyer" : "foyer";
  if (foco && de && de !== para) await cortar(de, para, trocarCena);
  else trocarCena();
}

function encenar(rota, def, modulo, foco) {
  desmontar?.();
  audio.pararTudo();
  ouvintes = new Set();
  const chave = ROTAS[rota] ? rota : "";
  const mudou = document.body.dataset.rota !== (chave || "foyer");
  document.body.dataset.rota = chave || "foyer";
  document.body.classList.remove("em-cena", "ampliado");
  if (mudou) anunciarSala(def);
  if (mudou) pintarFundo(chave);
  document.title = chave ? `${def.titulo} | Ciência em Cena` : "Ciência em Cena";
  marcarCorpo();
  cabecalho(chave);
  palco.replaceChildren();
  desmontar = modulo.montar(palco, {
    sala: gaveta(chave || "epilogo"),
    renderizar,
    parte: parteDoLink(),
    atualizarTopo: () => cabecalho(chave),
    aoAjustar: (f) => ouvintes.add(f),
    /** A própria sala mudou um ajuste: avisa a casca e as cenas. */
    ajustar: (o) => { marcarCorpo(); cabecalho(chave); fundo?.acertar(); ouvintes.forEach((f) => f(o)); },
  }) ?? null;
  if (foco) {
    entrarEmCena();
    window.scrollTo(0, 0);
    const alvo = palco.querySelector("h1") ?? palco;
    alvo.setAttribute("tabindex", "-1");
    alvo.focus({ preventScroll: true });
    anunciar(def.titulo);
  }
  if (!guardaFunciona) anunciar("Este navegador não está guardando o progresso.");
}

document.querySelector("[data-pular]").addEventListener("click", (e) => {
  e.preventDefault(); // o hash é da rota; aqui só movemos o foco
  palco.focus();
});

window.addEventListener("hashchange", () => renderizar());
acervo();
rodape();
renderizar({ foco: false });

// Janela de conferência para os testes de navegador. Só leitura.
window.__cena = { audio: { registro: audio.registro, vozesAtivas: audio.vozesAtivas } };
