// Epílogo: o que percebi, o que medi, o que ficou sem resposta.

import { h } from "../nucleo/dom.js";
import * as audio from "../nucleo/audio.js";
import { subirAoPalco, camera, JUNTAS } from "../nucleo/materia.js";
import { movimentoReduzido } from "../nucleo/acesso.js";
import { chuvaDePapel } from "./luz.js";
import { emPe, repousoB, reverencia, esqueleto, frenteDe } from "./corpos.js";
import { interprete, CORES } from "./elenco.js";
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

// ---------- o elenco volta ao palco ----------
const FILA = [["nair", "teatro"], ["a", "danca"], ["maestro", "partitura"], ["b", "danca"], ["tome", "teatro"]];

/** Os cinco intérpretes de mãos dadas. Quem é de uma sala ainda não concluída aparece desfeito. */
function agradecimento(lugar) {
  const V = new Float32Array(16);
  const V2 = new Float32Array(16);
  const J = FILA.map(() => new Float32Array(JUNTAS * 3));
  let comeco = null; // instante da última reverência
  let pedido = false;
  const palco = subirAoPalco(lugar, (g) => {
    if (pedido) { comeco = g.t; pedido = false; }
    comeco ??= g.t + 1.6;
    const pr = g.W / g.H;
    const poucos = pr < 1.25;
    const d = g.t - comeco;
    const curva = (atraso) => { const u = d - atraso; return u <= 0 ? 0 : u < 1 ? u : u < 2 ? 1 : u < 3.2 ? 1 - (u - 2) / 1.2 : 0; };
    camera([0.35 * Math.sin(g.t * 0.15), 1.4, poucos ? 6.4 : Math.max(6, 10.4 / pr)], [0, 1.22, 0], 0.5, pr, [0, 0], V);
    V2.set(V);
    for (let i = 4; i < 8; i++) V2[i] = -V[i];
    for (const reflexo of [true, false]) FILA.forEach(([quem, sala], i) => {
      if (poucos && sala === "teatro") return;
      const pronta = situacao(sala) === "concluida";
      const base = quem === "b" ? { ...repousoB(g.t, 1), maoE: [0.4, -0.3, 0.1], maoD: [-0.4, -0.3, 0.1], pulsoE: null, pulsoD: null, saia: 1 } : { ...emPe(g.t, i), larg: quem === "maestro" ? 1.12 : 1 };
      const p = reverencia(movimentoReduzido() ? 0 : curva(Math.abs(i - 2) * 0.16), base, g.t);
      p.raiz = [(i - 2) * 0.82, 0, -0.12 * Math.abs(i - 2)];
      p.giro = (2 - i) * 0.1;
      if (quem === "nair") p.coque = [0, 0.1, -0.14];
      if (quem === "tome") p.cabo = true;
      g.corpo(interprete(quem, 4200), esqueleto(p, J[i]), {
        V: reflexo ? V2 : V, frente: frenteDe(p.giro), cores: CORES[quem], tam: g.H * 0.046, luz: (pronta ? 1.35 : 0.6) * (reflexo ? 0.12 : 1), solto: pronta ? 0 : 0.03, silhueta: reflexo ? 0 : pronta ? 0.55 : 0.3,
        parte: reflexo ? 0.4 : 1, L: [0.1, 0.8, 0.58], L2: [(i - 2) * 0.35 || 0.3, 0.3, -0.8], C2: [0.5, 0.28, 0.35], amb: 0.25, opaco: 0.7 });
    });
    g.poeira({ V, caixa: [3, 1.6, 1.4], cor: [1, 0.75, 0.5], foco: [0, 0, 0], tam: g.H * 0.02 });
  });
  return { palco, curvar() { pedido = true; palco?.pedir(); } };
}

export function montar(raiz, ctx) {
  const e = ctx.sala.ler();
  const lugar = h("div", { class: "elenco-palco", "aria-hidden": "true" });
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
      : h("button", { type: "button", class: "botao", onClick: () => { ctx.sala.gravar({ concluida: true }); pintarFim(); cortinaFinal(); fim.querySelector("a").focus({ preventScroll: true }); anunciar("Epílogo concluído. O elenco agradece."); } }, "Encerrar a visita"));
  pintarFim();

  raiz.append(h("article", { class: "folha-texto epilogo" },
    h("header", { class: "sala-topo" }, lugar,
      h("h1", {}, "Epílogo"),
      h("p", { class: "sala-pergunta" }, "O que você conseguiu perceber quando mudou a forma de observar?")),
    !todasConcluidas() && h("p", { class: "dica" }, "Você ainda não concluiu ", faltam.map((k, i) => [i > 0 && (i === faltam.length - 1 ? " e " : ", "), h("a", { href: `#/${k}` }, NOME_SALA[k])]), ". Dá para responder mesmo assim e voltar depois."),
    h("div", { class: "quadro-epilogo" }, SALAS.map((sala) => h("section", {},
      h("h2", {}, NOME_SALA[sala]),
      h("div", { class: "celulas" }, Object.keys(COLUNAS).map((c) => celula(sala, c)))))),
    h("p", { class: "fecho" }, "Na música, você ouviu a mudança que o total final esconde. Na dança, viu as trocas que a contagem esconde. No teatro, separou sensação, medida e explicação."),
    escrita({ rotulo: "Em qual sala mudar o jeito de observar mudou a sua conclusão? Por quê?", valor: e.reflexao, aoMudar: (v) => ctx.sala.gravar({ reflexao: v }) }),
    fim));

  const elenco = agradecimento(lugar);
  const aplausos = () => { audio.ativar(); audio.aplaudir(5.2); elenco.curvar(); };
  function cortinaFinal() {
    window.scrollTo({ top: 0, behavior: movimentoReduzido() ? "instant" : "smooth" });
    aplausos();
    chuvaDePapel(4.4);
  }
  lugar.addEventListener("click", aplausos);
  ctx.aoAjustar((o) => { if (o === "movimento") elenco.palco?.acertar(); });
  return () => elenco.palco?.parar();
}
