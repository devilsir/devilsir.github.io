// Caderno: resumo do que a pessoa escolheu e escreveu. Copiar ou imprimir, sem nome.

import { h, trocar, num } from "../nucleo/dom.js";
import { anunciar } from "../nucleo/acesso.js";
import { SALAS, gaveta, situacao, apagarTudo } from "../nucleo/progresso.js";
import { COMPOSICAO_INICIAL } from "../dados/partitura.js";
import { CARTOES, TIPOS, CONTRAPROVAS } from "../dados/teatro.js";
import { VEREDITOS } from "../motores/veredito.js";
import { pecas } from "./teatro.js";
import { NOME_SALA, COLUNAS } from "./epilogo.js";

const ESTADO = { nova: "não visitada", andamento: "em andamento", concluida: "concluída" };

/** Só entra no resumo o que existe. Devolve [{ titulo, estado, itens: [[rótulo, texto]] }]. */
export function resumo() {
  const p = gaveta("partitura").ler();
  const d = gaveta("danca").ler();
  const t = gaveta("teatro").ler();
  const e = gaveta("epilogo").ler();
  const serie = { A: "Série A", B: "Série B", igual: "As duas igualmente" };
  const mudou = p.composicao && JSON.stringify(p.composicao) !== JSON.stringify(COMPOSICAO_INICIAL);
  const secoes = [
    {
      titulo: NOME_SALA.partitura, estado: ESTADO[situacao("partitura")], itens: [
        ["Palpite antes de ouvir", { mesmo: "dez notas no mesmo ritmo", diferente: "dez notas em ritmos diferentes", naosei: "ainda não sabia" }[p.palpite]],
        ["Mais rápida entre 0 e 5 s", serie[p.r1]],
        ["Mais rápida entre 15 e 20 s", serie[p.r2]],
        ["Total igual, taxas diferentes", p.texto2],
        ["Minha composição", mudou && p.composicao.map((q) => `${q.t} s: ${num(q.n)} mmol`).join("; ")],
        ["Ditados acertados", p.ditados ? String(p.ditados) : ""],
        ["Fora do teatro: comprimidos", { triturado: "o triturado começa mais rápido", iguais: "os dois liberam no mesmo ritmo", nada: "não dá para dizer antes do fim" }[p.fora]],
        ["Meu indício foi", p.indicio],
        ["Só o total final não mostra", p.total],
      ],
    },
    {
      titulo: NOME_SALA.danca, estado: ESTADO[situacao("danca")], itens: [
        ["Cenas ensaiadas", (d.ensaiadas ?? []).map((x) => x.nome).join(", ")],
        ["Cena de equilíbrio dinâmico", { vaivem: "Vaivém", parada: "Tudo parado", ambas: "Vaivém e Tudo parado", desigual: "Desencontro" }[d.r2]],
        ["Para distinguir cenas com a mesma foto", { final: "observar a contagem final", trocas: "observar as passagens em cada sentido", total: "observar o total" }[d.r3]],
        ["Por que uma foto não basta", d.texto3],
        ["Fora do teatro: garrafa fechada", { trocam: "as moléculas continuam entrando e saindo no mesmo ritmo", pararam: "as moléculas pararam", metade: "metade no líquido, metade no ar" }[d.fora]],
        ["Constante sem parar", d.defesa],
      ],
    },
    {
      titulo: NOME_SALA.teatro, estado: ESTADO[situacao("teatro")], itens: [
        ["Palpite antes de medir", { metal: "a de metal marcaria menos", igual: "as duas marcariam igual", madeira: "a de pau marcaria menos" }[t.palpite]],
        ["Evidências recolhidas", pecas(t.ev ?? {}).map((q) => q.texto).join("; ")],
        ["Tipos de afirmação", CARTOES.filter((c) => TIPOS[t.triagem?.[c.id]]).map((c) => `${TIPOS[t.triagem[c.id]].nome}: ${c.texto}`).join(" ")],
        ["Veredito escolhido", VEREDITOS.find((v) => v.id === t.veredito)?.texto],
        ["Contaria contra a explicação", CONTRAPROVAS.find((c) => c.id === t.contra)?.texto],
        ["O que me faria mudar", t.mudaria],
        ...(t.versoes ?? []).map((v, i) => [`Veredito, versão ${i + 1}`, v]),
        ["Rascunho do veredito", t.rascunho && t.rascunho.trim() !== t.versoes?.at(-1) ? t.rascunho : ""],
        ["O que cada evidência autoriza", t.filosofia],
        ["Fora do teatro: piso e tapete", { troca: "o pé perde energia mais depressa para a cerâmica", menos: "a cerâmica ficou a uma temperatura mais baixa", aquece: "o tapete produz calor" }[t.fora]],
      ],
    },
    {
      titulo: "Epílogo", estado: e.concluida ? "concluído" : "", itens: [
        ...SALAS.flatMap((s) => Object.keys(COLUNAS).map((c) => [`${NOME_SALA[s]}, ${COLUNAS[c].toLowerCase()}`, e[`${s}.${c}`]])),
        ["Mudar o jeito de observar", e.reflexao],
      ],
    },
  ];
  return secoes.map((x) => ({ ...x, itens: x.itens.filter(([, v]) => typeof v === "string" && v.trim()) }));
}

export function resumoEmTexto(secoes) {
  return ["CIÊNCIA EM CENA: caderno da visita", "",
    ...secoes.flatMap((x) => [x.estado ? `${x.titulo} (${x.estado})` : x.titulo, ...(x.itens.length ? x.itens.map(([r, v]) => `- ${r}: ${v}`) : ["- Sem anotações."]), ""])].join("\n").trim();
}

/** Baixa o resumo como arquivo de texto, criado aqui mesmo no navegador. */
function baixar(texto) {
  const url = URL.createObjectURL(new Blob([`\uFEFF${texto}`], { type: "text/plain;charset=utf-8" }));
  const a = h("a", { href: url, download: "caderno-ciencia-em-cena.txt" });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const a = h("textarea", { valor: texto, class: "so-leitor" });
    document.body.append(a);
    a.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* sem permissão */ }
    a.remove();
    return ok;
  }
}

export function montar(raiz, ctx) {
  const secoes = resumo();
  const vazio = secoes.every((x) => !x.itens.length);
  const aviso = h("p", { role: "status", class: "dica" });
  const apagar = h("div", { class: "fila" });
  const normal = () => trocar(apagar, h("button", { type: "button", class: "ligacao", onClick: confirmar }, "Apagar toda a visita"));
  function confirmar() {
    trocar(apagar, h("span", {}, "Apagar as anotações das três salas e do epílogo?"),
      h("button", { type: "button", class: "botao", onClick: async () => { apagarTudo(); await ctx.renderizar(); anunciar("Visita apagada."); } }, "Apagar tudo"),
      h("button", { type: "button", class: "botao-2", onClick: () => { normal(); apagar.querySelector("button").focus(); } }, "Cancelar"));
    apagar.querySelector("button").focus();
  }
  normal();

  raiz.append(h("article", { class: "folha-texto caderno" },
    h("h1", {}, "Caderno da visita"),
    h("p", { class: "nao-imprimir" }, "Aqui fica o que você escolheu e escreveu. Está guardado só neste navegador, sem nome e sem envio."),
    h("div", { class: "fila nao-imprimir" },
      h("button", { type: "button", class: "botao", onClick: async () => { aviso.textContent = (await copiar(resumoEmTexto(secoes))) ? "Resumo copiado." : "Não foi possível copiar. Selecione o texto abaixo ou use Imprimir."; } }, "Copiar resumo"),
      h("button", { type: "button", class: "botao-2", onClick: () => { baixar(resumoEmTexto(secoes)); aviso.textContent = "Arquivo de texto criado."; } }, "Baixar em texto"),
      h("button", { type: "button", class: "botao-2", onClick: () => window.print() }, "Imprimir")),
    aviso,
    vazio && h("p", {}, "Ainda não há anotações. Elas aparecem conforme você responde nas salas."),
    secoes.map((x, i) => h("section", { class: "folha-caderno" },
      h("h2", {}, x.titulo, x.estado && h("span", { class: "estado-sala" }, x.estado)),
      x.itens.length ? h("dl", {}, x.itens.map(([r, v]) => h("div", {}, h("dt", {}, r), h("dd", {}, v)))) : h("p", { class: "dica" }, "Sem anotações."),
      h("a", { class: "ligacao nao-imprimir", href: `#/${SALAS[i] ?? "epilogo"}` }, i < 3 ? "Voltar a esta sala" : "Ir ao epílogo"))),
    h("div", { class: "nao-imprimir" }, apagar)));
}
