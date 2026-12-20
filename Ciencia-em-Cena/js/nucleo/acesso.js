// Acessibilidade: anúncios para leitor de tela, movimento reduzido e componentes
// de atividade (pergunta, escrita, glossário) usados pelas três salas.

import { h, novoId, trocar } from "./dom.js";
import { pref } from "./progresso.js";

const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
export const aparelhoReduz = () => consulta.matches;
export const aoMudarAparelho = (f) => consulta.addEventListener("change", f);

export function movimentoReduzido() {
  const p = pref().movimento;
  return p === "reduzido" || (p === "sistema" && consulta.matches);
}

export function anunciar(texto) {
  const el = document.getElementById("avisos");
  if (!el) return;
  el.textContent = "";
  requestAnimationFrame(() => { el.textContent = texto; });
}

/** Botão de alternância com estado exposto. */
export function alternar(botao, ligado) {
  botao.setAttribute("aria-pressed", String(ligado));
}

/**
 * Pergunta de escolha única. A devolutiva explica; não soma pontos nem bloqueia.
 * devolutiva(valor) devolve { tom: "sim" | "quase" | "nota", texto, acao }.
 * acao: { rotulo, fazer } leva a pessoa de volta à evidência, em vez de só explicar.
 */
export function pergunta({ texto, opcoes, valor, aoEscolher, devolutiva }) {
  const nome = novoId("q");
  const retorno = h("div", { class: "retorno", role: "status" });
  const mostrar = (v) => {
    const r = v == null ? null : devolutiva?.(v);
    trocar(retorno,
      r ? h("p", { class: `devolutiva ${r.tom}` }, r.texto) : null,
      r?.acao ? h("button", { type: "button", class: "botao-2 evidencia", onClick: r.acao.fazer }, r.acao.rotulo) : null);
  };
  const campo = h("fieldset", { class: "pergunta" },
    h("legend", {}, texto),
    h("div", { class: "opcoes" }, opcoes.map((o) =>
      h("label", { class: "opcao" },
        h("input", {
          type: "radio", name: nome, valor: o.v, marcado: o.v === valor,
          onChange: () => { aoEscolher(o.v); mostrar(o.v); },
        }),
        h("span", {}, o.t)))),
    retorno);
  mostrar(valor);
  return campo;
}

export function escrita({ rotulo, dica, valor = "", aoMudar, linhas = 3 }) {
  const id = novoId("txt");
  return h("div", { class: "escrita" },
    h("label", { for: id }, rotulo),
    dica && h("p", { class: "dica", id: `${id}-d` }, dica),
    h("textarea", {
      id, rows: linhas, valor, maxlength: 1200, "aria-describedby": dica ? `${id}-d` : null,
      onInput: (e) => aoMudar(e.target.value),
    }));
}

/** Critérios à vista: quem confere o texto é a própria pessoa. */
export function criterios(itens) {
  return h("div", { class: "criterios" },
    h("p", {}, "Confira por sua conta. O texto…"),
    h("ul", {}, itens.map((i) => h("li", {}, i))));
}

export function glossario(itens) {
  return h("details", { class: "glossario", open: pref().guiado },
    h("summary", {}, "Palavras desta sala"),
    h("dl", {}, itens.map(([termo, def]) => h("div", {}, h("dt", {}, termo), h("dd", {}, def)))));
}

export function dobra(resumo, aberta, ...conteudo) {
  return h("details", { class: "dobra", open: aberta }, h("summary", {}, resumo), ...conteudo);
}

/** Navegação entre as partes de uma sala. Todas ficam abertas desde o começo. */
export function atos(lista, atual, aoTrocar, completas = []) {
  return h("nav", { class: "atos", "aria-label": "Partes desta sala" },
    h("ol", {}, lista.map((a) => h("li", {},
      h("button", { type: "button", "data-parte": a.id, "aria-current": a.id === atual ? "step" : null, class: completas.includes(a.id) ? "feita" : null, onClick: () => aoTrocar(a.id) },
        a.nome, completas.includes(a.id) && h("span", { class: "so-leitor" }, " (completa)"))))));
}
