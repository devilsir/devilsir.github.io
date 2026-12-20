// Epílogo: o que percebi, o que medi, o que ficou sem resposta.

import { h } from "../nucleo/dom.js";
import { escrita, anunciar } from "../nucleo/acesso.js";
import { SALAS, situacao, todasConcluidas } from "../nucleo/progresso.js";

export const NOME_SALA = { partitura: "Partitura da Reação", danca: "Dança do Equilíbrio", teatro: "As Testemunhas do Frio" };
export const COLUNAS = { percebi: "Percebi", medi: "Medi", aberto: "Ficou sem resposta" };

const OPCOES = {
  partitura: {
    percebi: ["As notas de A se apertavam no começo", "As notas de B se apertavam no fim", "As duas terminavam com dez notas"],
    medi: ["A taxa média num trecho de tempo", "O total formado em 20 s", "O intervalo entre as notas"],
    aberto: ["Por que A e B seguiram caminhos diferentes", "O que aconteceu entre dois pontos dados", "Se uma reação real faria igual"],
  },
  danca: {
    percebi: ["O palco não parou", "As pessoas de cada grupo mudaram", "Duas cenas tinham a mesma foto"],
    medi: ["Quantos havia em cada estado", "Quantas passagens em cada sentido", "O total de doze pessoas"],
    aberto: ["Como contar trocas que ninguém vê", "O que define a proporção de cada equilíbrio", "Como seria sem ciclos marcados"],
  },
  teatro: {
    percebi: ["A colher de metal parecia mais fria", "Cada testemunha falava de uma coisa", "Repetir o toque não media temperatura"],
    medi: ["A temperatura antes do toque", "A temperatura depois do toque", "A energia que saiu da pele"],
    aberto: ["O que outra pessoa sentiria", "Como seria com colheres de verdade", "Quanto a pressão do toque importa"],
  },
};

export function montar(raiz, ctx) {
  const e = ctx.sala.ler();
  const faltam = SALAS.filter((k) => situacao(k) !== "concluida");

  const celula = (sala, col) => {
    const chave = `${sala}.${col}`;
    const valor = e[chave] ?? "";
    const prontas = OPCOES[sala][col];
    const propria = valor !== "" && !prontas.includes(valor);
    const id = `ep-${sala}-${col}`;
    const campo = h("input", {
      type: "text", class: "campo-texto", maxlength: 200, valor: propria ? valor : "", "aria-label": `${COLUNAS[col]}, ${NOME_SALA[sala]}: escreva`,
      onInput: (ev) => ctx.sala.gravar({ [chave]: ev.target.value }),
    });
    campo.hidden = !propria;
    return h("div", { class: "celula" },
      h("label", { for: id }, COLUNAS[col]),
      h("select", {
        id,
        onChange: (ev) => {
          const v = ev.target.value;
          campo.hidden = v !== "*";
          ctx.sala.gravar({ [chave]: v === "*" ? campo.value : v });
          if (v === "*") campo.focus();
        },
      },
        h("option", { value: "", selected: valor === "" }, "Escolha"),
        prontas.map((o) => h("option", { value: o, selected: o === valor }, o)),
        h("option", { value: "*", selected: propria }, "Escrever a minha")),
      campo);
  };

  const fim = h("div", { class: "encerramento", role: "status" });
  const pintarFim = () => fim.replaceChildren(
    ctx.sala.ler().concluida
      ? h("div", { class: "fila" }, h("p", { class: "encerrada" }, "Visita guardada no caderno."), h("a", { class: "botao", href: "#/caderno" }, "Abrir o caderno"))
      : h("button", { type: "button", class: "botao", onClick: () => { ctx.sala.gravar({ concluida: true }); pintarFim(); fim.querySelector("a").focus(); anunciar("Epílogo concluído."); } }, "Encerrar a visita"));
  pintarFim();

  raiz.append(h("article", { class: "folha-texto epilogo" },
    h("header", { class: "sala-topo" },
      h("h1", {}, "Epílogo"),
      h("p", { class: "sala-pergunta" }, "O que você conseguiu perceber quando mudou a forma de observar?")),
    !todasConcluidas() && h("p", { class: "dica" }, "Você ainda não concluiu ", faltam.map((k, i) => [i > 0 && (i === faltam.length - 1 ? " e " : ", "), h("a", { href: `#/${k}` }, NOME_SALA[k])]), ". Dá para responder mesmo assim e voltar depois."),
    h("div", { class: "quadro-epilogo" }, SALAS.map((sala) => h("section", {},
      h("h2", {}, NOME_SALA[sala]),
      h("div", { class: "celulas" }, Object.keys(COLUNAS).map((c) => celula(sala, c)))))),
    h("p", { class: "fecho" }, "Na música, você ouviu a mudança que o total final esconde. Na dança, viu as trocas que a contagem esconde. No teatro, separou sensação, medida e explicação."),
    escrita({ rotulo: "Em qual sala mudar o jeito de observar mudou a sua conclusão? Por quê?", valor: e.reflexao, aoMudar: (v) => ctx.sala.gravar({ reflexao: v }) }),
    fim));
}
