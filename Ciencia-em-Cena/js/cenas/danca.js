// Sala II: Dança do Equilíbrio.

import { h, num, trocar, plural } from "../nucleo/dom.js";
import { pergunta, escrita, criterios, glossario, dobra, anunciar } from "../nucleo/acesso.js";
import { Relogio, Sequenciador } from "../nucleo/relogio.js";
import { pulsar } from "../nucleo/luz-viva.js";
import * as audio from "../nucleo/audio.js";
import { INICIAL, CICLOS, COREOGRAFIAS, SEGUNDOS_POR_CICLO as CICLO, IMPROVISO, VOZES_DANCA } from "../dados/danca.js";
import { prever, ajustar, levar, compararCenas, mesmaHistoria, improvisar } from "../motores/danca.js";
import { moldura, encerramento, laco, seletor, reguaDoTempo, levarParaFora, emCena, passo, botaoTocar, barraDoPalco, dicaDeGesto } from "./comum.js";
import { Palco, Paineis, roteiro, fotografia, graficosImproviso } from "./danca-palco.js";

const PALAVRAS = [
  ["Estado A e estado B", "as duas formas possíveis de cada participante. Na química, seriam duas substâncias que se transformam uma na outra."],
  ["A ⇌ B", "uma transformação que acontece nos dois sentidos."],
  ["Equilíbrio dinâmico", "situação em que as transformações continuam nos dois sentidos com a mesma rapidez. Por isso as quantidades ficam constantes."],
  ["Ciclo", "um intervalo de tempo da coreografia. É uma escolha da encenação."],
];

const REGRA = "Em cada ciclo, só pode passar quem já está no grupo quando ele começa, uma vez por pessoa.";
const lista = (ids) => ids.length < 2 ? `${ids[0] ?? ""}` : `${ids.slice(0, -1).join(", ")} e ${ids.at(-1)}`;
const copiar = (ciclos) => ciclos.map((c) => ({ ...c }));
const valida = (c) => {
  if (!Array.isArray(c) || c.length !== CICLOS) return false;
  try { prever(INICIAL, c); return c.every((z) => Number.isInteger(z.ab) && Number.isInteger(z.ba)); } catch { return false; }
};
const resumo = (c) => c.every((z) => z.ab === c[0].ab && z.ba === c[0].ba)
  ? `${c[0].ab} e ${c[0].ba} em todo ciclo`
  : c.map((z) => `${z.ab} e ${z.ba}`).join(" | ");

export function montar(raiz, ctx) {
  const guardado = ctx.sala.ler();
  let cena = valida(guardado.cena) ? copiar(guardado.cena) : copiar(COREOGRAFIAS.vaivem.ciclos);
  const ensaiadas = () => (ctx.sala.ler().ensaiadas ?? []).filter((e) => valida(e?.ciclos));
  let rot = null;
  let pararEm = null;
  let aoEnsaiar = () => {};
  let aoAndar = () => {};

  const dica = dicaDeGesto(ctx);
  let montando = false; // o palco mostra o fim de um ciclo em edição; tocar recomeça a cena
  let aoLevar = () => {};
  const palco = new Palco({
    aoSeguir: (id) => seguir(id === palco.seguido ? null : id),
    aoTocar: () => (relogio.tocando ? pausar() : tocar()),
    aoEsfregar: (t, fase) => {
      if (fase === "inicio") pausar();
      else if (fase === "mover") irPara(t);
      else dica.cumprir("esfregar");
    },
    aoPegar: () => { audio.ativar(); if (relogio.tocando) pausar(); },
    aoMudarLado: (lado) => { pulsar(0.6); audio.nota({ ...VOZES_DANCA[lado === "B" ? "ab" : "ba"], ganho: 0.55 }); },
    aoLevar: (id, lado) => aoLevar(id, lado),
  });
  const paineis = new Paineis();
  paineis.el.dataset.fimDaCena = "";
  const relogio = new Relogio({ fim: CICLOS * CICLO });
  const seq = new Sequenciador({
    relogio,
    aoPassar: () => pulsar(0.35),
    agendar: (e, atraso) => audio.nota({ ...VOZES_DANCA[e.sentido], atraso, ganho: 0.55 }),
    cancelar: audio.cancelarFuturas,
  });

  const anim = laco(() => {
    const q = seq.passo();
    let pos = q.posicao;
    if (pararEm !== null && pos >= pararEm) {
      pos = pararEm;
      seq.pausar();
      seq.ir(pos);
      pararEm = null;
    }
    quadro(pos);
    if (!relogio.tocando) {
      pintar();
      if (pos >= rot.duracao) terminou();
      return false;
    }
    return true;
  });

  let ultimoCiclo = -1;
  function quadro(pos) {
    palco.mostrar(pos);
    regua.pintar(pos);
    paineis.mostrar(rot, pos);
    const feitos = Math.floor(pos / CICLO + 1e-6);
    ciclo.textContent = pos >= rot.duracao ? `Fim do ciclo ${CICLOS}` : `Ciclo ${feitos + 1} de ${CICLOS}`;
    pintarCiclos();
    if (feitos !== ultimoCiclo) {
      ultimoCiclo = feitos;
      escreverTrocas(feitos);
      contarHistoria(feitos);
      aoAndar(feitos);
    }
  }

  function encenar(ciclos) {
    seq.pausar();
    pararEm = null;
    cena = copiar(ciclos);
    rot = roteiro(INICIAL, cena);
    seq.definirEventos(rot.passos.map((p) => ({ t: p.meio, sentido: p.sentido, id: p.id })));
    seq.ir(0);
    ultimoCiclo = -1;
    palco.t = 0;
    palco.encenar(rot);
    quadro(0);
    pintar();
  }

  function terminou() {
    const atuais = ensaiadas();
    if (!atuais.some((e) => mesmaHistoria(e.ciclos, cena))) {
      const pronta = Object.values(COREOGRAFIAS).find((c) => mesmaHistoria(c.ciclos, cena));
      const n = atuais.filter((e) => e.nome.startsWith("Cena sua")).length + 1;
      ctx.sala.gravar({ ensaiadas: [...atuais, { nome: pronta?.nome ?? `Cena sua ${n}`, ciclos: copiar(cena) }].slice(-9) });
    }
    const f = rot.quadros.at(-1).contagem;
    if (moldado.atual() === "assistir") ctx.sala.gravar({ assistiu: true });
    anunciar(`Ensaio terminado. ${f.A} em A e ${f.B} em B.`);
    aoEnsaiar();
  }

  // ---- controles ----
  const bTocar = botaoTocar(() => (relogio.tocando ? pausar() : tocar()));
  /** Os quatro ciclos da coreografia. Tocar num deles mostra como ele termina. */
  const faixa = h("div", { class: "ciclos", role: "group", "aria-label": "Ciclo em edição" });
  const cicloAtual = () => Math.min(CICLOS - 1, Math.floor(relogio.posicao / CICLO + 1e-6));
  const fimDoCiclo = (i) => (i + 1) * CICLO - 0.02;
  function mostrarCiclo(i) { pausar(); irPara(fimDoCiclo(i)); montando = true; }
  function pintarCiclos() {
    if (!palco.editavel || !rot) return;
    const i = cicloAtual();
    const chave = JSON.stringify([i, cena.map((c) => [c.ab, c.ba])]);
    if (chave === faixa.dataset.chave) return;
    const tinhaFoco = faixa.contains(document.activeElement);
    faixa.dataset.chave = chave;
    trocar(faixa, cena.map((c, k) => h("button", {
      type: "button", class: "ciclo", "aria-current": k === i ? "step" : null,
      "aria-label": `Ciclo ${k + 1}: ${c.ab} de A para B, ${c.ba} de B para A`,
      onClick: () => { dica.cumprir("ciclo"); mostrarCiclo(k); },
    }, h("strong", {}, k + 1), h("span", { class: "vai" }, "→ ", c.ab), h("span", { class: "vem" }, "← ", c.ba))));
    if (tinhaFoco) faixa.children[i].focus();
  }
  const bCiclo = h("button", { type: "button", class: "botao-2", onClick: () => { if (relogio.posicao >= rot.duracao) seq.ir(0); tocar((Math.floor(relogio.posicao / CICLO + 1e-6) + 1) * CICLO); } }, "Avançar um ciclo");
  const ciclo = h("p", { class: "placar" });
  const trocas = h("ol", { class: "trocas" });
  const irPara = (t) => { montando = false; seq.ir(t); pararEm = null; quadro(t); };
  const regua = reguaDoTempo({
    rotulo: "Posição na cena", fim: CICLOS * CICLO, marcas: ["início", "1", "2", "3", "4"],
    dizer: (t) => `ciclo ${Math.min(CICLOS, Math.floor(t / CICLO) + 1)}`, aoIr: irPara,
  });

  // ---- acompanhar um bailarino ----
  const escolhaSeguir = h("select", { id: "seguir", onChange: (e) => seguir(Number(e.target.value) || null) },
    h("option", { value: "" }, "ninguém"), Array.from({ length: 12 }, (_, i) => h("option", { value: i + 1 }, `nº ${i + 1}`)));
  const historia = h("p", { class: "historia", role: "status" });
  function seguir(id) {
    palco.seguir(id);
    escolhaSeguir.value = id ?? "";
    if (id) { ctx.sala.gravar({ seguiu: true }); dica.cumprir("seguir"); }
    contarHistoria(Math.max(0, ultimoCiclo));
  }
  function contarHistoria(feitos) {
    historia.hidden = !palco.seguido || !rot;
    if (historia.hidden) return;
    const estados = rot.marcas.slice(0, feitos + 1).map((m) => m[palco.seguido][0]);
    const mudou = estados.filter((e, i) => i && e !== estados[i - 1]).length;
    trocar(historia, h("strong", {}, `Nº ${palco.seguido}: `),
      estados.map((e, i) => [i > 0 && h("span", { class: "seta" }, " → "), h("span", { class: `ficha ficha-${e}` }, e)]),
      feitos > 0 && h("span", { class: "dica" }, mudou ? ` trocou ${plural(mudou, "vez", "vezes")} em ${plural(feitos, "ciclo", "ciclos")}` : ` não trocou em ${plural(feitos, "ciclo", "ciclos")}`));
  }

  function tocar(ate = null) {
    audio.ativar();
    dica.cumprir("tocar");
    if (montando) { montando = false; seq.ir(0); }
    ctx.sala.gravar({});
    pararEm = ate;
    seq.tocar();
    pintar();
    anim.ligar();
  }
  function pausar() { seq.pausar(); pararEm = null; pintar(); }
  function pintar() {
    emCena(relogio.tocando);
    bTocar.pintar(relogio.tocando);
    bCiclo.disabled = relogio.tocando;
  }

  function escreverTrocas(feitos) {
    trocar(trocas, rot.trocas.slice(0, feitos).map((t, i) => h("li", {},
      h("span", {},
        t.ab.length + t.ba.length === 0 ? `Ciclo ${i + 1}: ninguém trocou.` : [
          `Ciclo ${i + 1}: `,
          t.ab.length > 0 && `${lista(t.ab)} ${t.ab.length > 1 ? "passaram" : "passou"} a B`,
          t.ab.length > 0 && t.ba.length > 0 && "; ",
          t.ba.length > 0 && `${lista(t.ba)} ${t.ba.length > 1 ? "passaram" : "passou"} a A`, "."]),
      h("button", { type: "button", class: "ligacao", "aria-label": `Rever ciclo ${i + 1}`, onClick: () => { seq.pausar(); seq.ir(i * CICLO); tocar((i + 1) * CICLO); } }, "Rever"))));
    vazio.hidden = feitos > 0;
  }
  const vazio = h("p", { class: "dica" }, "Os números aparecem aqui ao fim de cada ciclo.");

  const coluna = h("div", { class: "palco-danca" },
    h("div", { class: "com-dica" }, palco.el, dica.el),
    barraDoPalco("Ensaio", ctx, {
      tocar: bTocar.el, regua: regua.el,
      mais: [
        bCiclo,
        h("button", { type: "button", class: "botao-2", onClick: () => { pausar(); irPara(0); } }, "Voltar ao início"),
        h("label", { class: "junto" }, "Velocidade ",
          h("select", { onChange: (e) => seq.velocidade(Number(e.target.value)) }, [[0.5, "Lenta"], [1, "Normal"], [2, "Rápida"]].map(([v, t]) => h("option", { value: v, selected: v === 1 }, t)))),
        h("label", { class: "junto" }, "Acompanhar ", escolhaSeguir)],
    }),    faixa,
    h("div", { class: "fila placar-danca" }, ciclo, historia),
    paineis.el,
    dobra("Quem trocou de figurino", window.innerWidth > 900, vazio, trocas));

  function reverCena() {
    pausar();
    irPara(0);
    palco.el.scrollIntoView({ block: "nearest" });
    tocar();
  }

  // ---- parte 1 ----
  function assistir(p) {
    const e = ctx.sala.ler();
    encenar(COREOGRAFIAS.vaivem.ciclos);
    p.append(
      h("h2", {}, "Oito e quatro, quatro vezes"),
      h("p", {}, "Cada figurino é um estado. Ao cruzar o centro, o bailarino muda de estado e troca de figurino. São sempre doze pessoas."),
      moldado.guia([
        { t: "Escolha alguém para acompanhar: toque num bailarino.", ok: (x) => x.seguiu },
        { t: "Toque no palco vazio e veja até o fim do ciclo 4, de olho nessa pessoa e nos dois gráficos.", ok: (x) => x.assistiu },
        { t: "Responda o que aconteceu no caminho.", ok: (x) => x.r1 != null },
      ]),
      h("p", { class: "dica" }, "Cada passagem toca uma nota: aguda de A para B, grave de B para A."),
      passo(3, pergunta({
        texto: "A contagem terminou em 8 A e 4 B, como começou. O que aconteceu no caminho?",
        valor: e.r1,
        opcoes: [
          { v: "nada", t: "Nada. Se a contagem não mudou, ninguém trocou." },
          { v: "compensa", t: "Houve trocas, e as passagens num sentido compensaram as do outro." },
          { v: "volta", t: "Cada pessoa foi e voltou para o seu lugar." },
        ],
        aoEscolher: (v) => ctx.sala.gravar({ r1: v }),
        devolutiva: (v) => ({
          nada: { tom: "quase", texto: "O gráfico da esquerda sozinho sugere isso. O da direita mostra duas passagens em cada sentido, em todos os ciclos.", acao: { rotulo: "Rever a cena", fazer: reverCena } },
          compensa: { tom: "sim", texto: "Duas pessoas passaram a B enquanto duas passaram a A. A contagem ficou constante com o palco em movimento." },
          volta: { tom: "quase", texto: "Veja a lista de quem trocou. Em cada ciclo são outras pessoas, e os grupos terminam com integrantes diferentes.", acao: { rotulo: "Acompanhar o nº 1", fazer: () => { seguir(1); reverCena(); } } },
        })[v],
      })),
      h("div", {}, moldado.proxima()),
      glossario(PALAVRAS));
  }

  const terminaEm = (f) => ensaiadas().some((e) => f(prever(INICIAL, e.ciclos).at(-1), e.ciclos));

  // ---- parte 2 ----
  function coreografar(p) {
    const e = ctx.sala.ler();
    encenar(valida(e.cena) ? e.cena : COREOGRAFIAS.vaivem.ciclos);
    const prontas = h("div", { class: "seletor", role: "group", "aria-label": "Começar de uma cena pronta" });
    const corpo = h("tbody", {});
    const aviso = h("p", { class: "dica", role: "status" });
    const saida = h("div", { role: "status" });
    const tabela = h("div", {});
    let palpite = null; // quantos em A no fim, dito antes de ver
    let visto = false; // a cena atual já foi ensaiada?
    const lugarPalpite = h("div", { class: "palpite" });
    // doze figurinhas que se vestem conforme o dedo anda
    const gente = h("div", { class: "gente-palpite", "aria-hidden": "true" });
    const textoPalpite = h("p", { class: "dica" });
    const campoPalpite = h("input", { type: "range", id: "palpite-a", min: 0, max: 12, step: 1, onInput: (ev) => { palpite = Number(ev.target.value); desenharPalpite(); } });
    lugarPalpite.append(
      h("label", { for: "palpite-a" }, h("strong", {}, "Seu palpite: "), "no fim do ciclo 4, quantos estarão em A?"),
      h("div", { class: "palpite-trilho" }, gente, campoPalpite), textoPalpite);
    function desenharPalpite() {
      const n = palpite ?? 8;
      campoPalpite.value = n;
      campoPalpite.disabled = visto;
      campoPalpite.setAttribute("aria-valuetext", palpite == null ? "sem palpite" : `${n} em A e ${12 - n} em B`);
      lugarPalpite.classList.toggle("sem-palpite", palpite == null);
      trocar(gente, Array.from({ length: 12 }, (_, i) => h("i", { class: i < n ? "em-a" : "em-b" })));
      textoPalpite.textContent = palpite == null ? "Deslize sobre as figuras. É opcional, e a previsão aparece depois do ensaio." : `${n} em A e ${12 - n} em B`;
    }

    aoLevar = (id, lado) => {
      const i = cicloAtual();
      dica.cumprir("levar");
      mudar(levar(INICIAL, cena, i, id, lado));
      mostrarCiclo(i);
      anunciar(`Ciclo ${i + 1}: ${cena[i].ab} de A para B, ${cena[i].ba} de B para A.`);
    };

    const mudar = (novos, foco) => {
      const r = ajustar(INICIAL, novos);
      const posteriores = r.ajustados.map((i) => i + 1);
      aviso.textContent = posteriores.length
        ? `Reduzi ${posteriores.length > 1 ? "os ciclos" : "o ciclo"} ${lista(posteriores)}: não havia tanta gente no grupo.`
        : REGRA;
      encenar(r.ciclos);
      ctx.sala.gravar({ cena: r.ciclos });
      trocar(saida);
      palpite = null;
      visto = false;
      desenharPalpite();
      desenharEditor(foco);
    };

    function desenharEditor(foco) {
      const fotos = prever(INICIAL, cena);
      const { limites } = ajustar(INICIAL, cena);
      trocar(prontas, Object.values(COREOGRAFIAS).map((c) =>
        h("button", { type: "button", class: "botao-2", "aria-pressed": String(mesmaHistoria(c.ciclos, cena)), title: c.resumo, "data-foco": `pronta-${c.id}`, onClick: () => mudar(copiar(c.ciclos), `pronta-${c.id}`) }, c.nome)));
      const passo = (i, dir, rotulo) => {
        const v = cena[i][dir];
        const max = limites[i][dir];
        const b = (d, t, nome) => h("button", {
          type: "button", disabled: d < 0 ? v <= 0 : v >= max, "data-foco": `${i}${dir}${d}`, "aria-label": `${nome}: ciclo ${i + 1}, ${rotulo}`,
          onClick: () => { const n = copiar(cena); n[i][dir] = v + d; mudar(n, `${i}${dir}${d}`); },
        }, t);
        return h("td", {}, h("div", { class: "passo" }, b(-1, "−", "Menos uma"), h("output", { "aria-label": `${v} ${rotulo}, no máximo ${max}` }, v), b(1, "+", "Mais uma")));
      };
      trocar(corpo, cena.map((_, i) => h("tr", {},
        h("th", { scope: "row" }, i + 1), passo(i, "ab", "de A para B"), passo(i, "ba", "de B para A"),
        h("td", { class: "previsto" }, visto ? `${fotos[i + 1].A} A, ${fotos[i + 1].B} B` : h("span", { title: "Aparece depois do ensaio" }, "?")))));
      if (foco) {
        const alvo = p.querySelector(`[data-foco="${foco}"]`);
        (alvo && !alvo.disabled ? alvo : alvo?.parentElement.querySelector("button:not(:disabled)"))?.focus();
      }
    }

    function desenharTabela() {
      const es = ensaiadas();
      trocar(tabela, es.length > 0 && h("div", { class: "rolagem" }, h("table", {},
        h("caption", {}, "Cenas que você já ensaiou"),
        h("thead", {}, h("tr", {}, ["Cena", "A→B e B→A", "Fim"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", {}, es.map((x) => {
          const f = prever(INICIAL, x.ciclos).at(-1);
          return h("tr", {}, h("th", { scope: "row" }, x.nome), h("td", {}, resumo(x.ciclos)), h("td", {}, `${f.A} A, ${f.B} B`));
        })))));
    }

    aoEnsaiar = () => {
      const previsto = prever(INICIAL, cena).at(-1);
      const noPalco = palco.contarNoPalco();
      const total = rot.passos.length;
      visto = true;
      desenharEditor();
      desenharPalpite();
      trocar(saida, h("p", { class: "resultado" },
        h("strong", {}, `Previsto: ${previsto.A} A e ${previsto.B} B. No palco: ${noPalco.A} A e ${noPalco.B} B.`),
        ` Houve ${plural(total, "passagem", "passagens")} e o total continuou em ${noPalco.A + noPalco.B} pessoas.`),
        palpite != null && h("p", { class: `devolutiva ${palpite === noPalco.A ? "sim" : "quase"}` }, palpite === noPalco.A
          ? `Seu palpite, ${palpite} em A, se confirmou.`
          : `Seu palpite era ${palpite} em A. Para achar ${noPalco.A}, parta de 8 e, a cada ciclo, tire quem foi para B e some quem voltou para A.`));
      desenharTabela();
    };
    aviso.textContent = REGRA;
    desenharEditor();
    desenharPalpite();
    desenharTabela();

    p.append(
      h("h2", {}, "Monte e compare três cenas"),
      h("p", {}, "Arraste um bailarino para o outro lado: ele troca de figurino e a passagem entra no ciclo marcado. Trazer de volta desfaz. Depois toque no palco para ver a cena inteira."),
      moldado.guia([
        { t: "Ensaie até o fim uma cena com trocas que termine em 8 e 4.", ok: () => terminaEm((f, c) => f.A === 8 && c.some((z) => z.ab)) },
        { t: "Ensaie a cena Tudo parado.", ok: () => terminaEm((_, c) => c.every((z) => !z.ab && !z.ba)) },
        { t: "Ensaie uma cena que termine diferente de 8 e 4. Dê um palpite antes.", ok: () => terminaEm((f) => f.A !== 8) },
        { t: "Responda qual delas representa o equilíbrio dinâmico.", ok: (x) => x.r2 != null },
      ]),
      h("div", { class: "partir" }, h("span", { class: "dica" }, "Comece de uma cena pronta:"), prontas),
      aviso, passo(2, lugarPalpite),
      saida, tabela,
      dobra("Montar a cena por números", false, h("div", { class: "rolagem" }, h("table", { class: "editor" },
        h("thead", {}, h("tr", {}, ["Ciclo", "A → B", "B → A", "Previsão"].map((t) => h("th", { scope: "col" }, t)))), corpo))),
      passo(3, pergunta({
        texto: "Qual cena representa o equilíbrio dinâmico deste modelo?",
        valor: e.r2,
        opcoes: [{ v: "vaivem", t: "Vaivém" }, { v: "parada", t: "Tudo parado" }, { v: "ambas", t: "As duas, porque ambas ficam em 8 e 4" }, { v: "desigual", t: "Desencontro" }],
        aoEscolher: (v) => ctx.sala.gravar({ r2: v }),
        devolutiva: (v) => ({
          vaivem: { tom: "sim", texto: "As passagens continuam nos dois sentidos e acontecem na mesma quantidade por ciclo. É isso que mantém 8 e 4." },
          parada: { tom: "quase", texto: "A composição é constante, mas nada se transforma: são zero passagens nos dois sentidos. No equilíbrio dinâmico, a troca continua." },
          ambas: { tom: "quase", texto: "As duas têm a mesma contagem. Só o Vaivém tem transformação acontecendo. A contagem, sozinha, não separa as duas." },
          desigual: { tom: "quase", texto: "No Desencontro, passam mais pessoas num sentido que no outro, e a composição muda a cada ciclo." },
        })[v],
      })),
      h("div", {}, moldado.proxima()),
      glossario(PALAVRAS));
  }

  // ---- parte 3 ----
  function historias(p) {
    const e = ctx.sala.ler();
    encenar(valida(e.cena) ? e.cena : COREOGRAFIAS.vaivem.ciclos);
    const es = ensaiadas();
    const lugar = h("div", { class: "comparacao" });
    const depois = h("div", { class: "painel" });
    let a = es[e.h1] ? e.h1 : 0;
    let b = es[e.h2] ? e.h2 : Math.min(1, es.length - 1);

    p.append(
      h("h2", {}, "Mesma foto, outra história"),
      h("p", {}, "Encontre duas cenas com a mesma foto no começo e no fim, mas com histórias diferentes no meio."),
      moldado.guia([
        { t: "Ensaie pelo menos duas cenas na parte Coreografar.", ok: () => ensaiadas().length > 1 },
        { t: "Escolha duas cenas com a mesma foto no fim e meios diferentes.", ok: (x) => x.achou },
        { t: "Diga o que é preciso observar para separar as duas.", ok: (x) => x.r3 != null },
      ]));

    if (es.length < 2) {
      p.append(
        h("p", {}, es.length ? `Você ensaiou só uma cena até agora (${es[0].nome}). Para comparar, ensaie pelo menos mais uma até o fim.` : "Ensaie pelo menos duas cenas até o fim. Elas aparecem aqui para comparar."),
        h("div", {}, h("button", { type: "button", class: "botao", onClick: () => moldado.abrir("coreografar") }, "Ir ensaiar")));
      return;
    }
    const escolha = (rotulo, valor, mudar) => h("label", { class: "junto" }, rotulo,
      h("select", { onChange: (ev) => mudar(Number(ev.target.value)) }, es.map((x, i) => h("option", { value: i, selected: i === valor }, x.nome))));

    function comparar() {
      ctx.sala.gravar({ h1: a, h2: b });
      const [x, y] = [es[a], es[b]];
      const r = compararCenas(INICIAL, x.ciclos, y.ciclos);
      const achou = r.mesmoInicio && r.mesmoFim && r.meioDiferente;
      trocar(lugar,
        [x, y].map((c) => h("section", {},
          h("h3", {}, c.nome),
          fotografia(INICIAL, "Começo"),
          fotografia(prever(INICIAL, c.ciclos).at(-1), "Fim"),
          h("p", { class: "conta" }, "Meio, A→B e B→A: ", resumo(c.ciclos)),
          h("button", { type: "button", class: "ligacao", onClick: () => { encenar(c.ciclos); palco.el.scrollIntoView({ block: "nearest" }); tocar(); } }, "Ver no palco"))),
        h("p", { class: `devolutiva ${achou ? "sim" : "nota"}`, role: "status" },
          achou ? "Achou. As fotos são iguais e o meio é diferente. Pelas fotos, ninguém saberia qual cena aconteceu."
            : !r.meioDiferente ? "São a mesma história. Escolha outra cena num dos lados."
              : "As fotos do fim são diferentes, então elas já separam as duas cenas. Procure um par com o mesmo fim."));
      if (achou && !ctx.sala.ler().achou) ctx.sala.gravar({ achou: true });
      depois.hidden = !achou;
    }
    depois.append(
      pergunta({
        texto: "O que você precisa observar para distinguir as duas?",
        valor: e.r3,
        opcoes: [
          { v: "final", t: "A contagem final, com mais cuidado" },
          { v: "trocas", t: "As passagens em cada sentido, ao longo do tempo" },
          { v: "total", t: "O total de bailarinos" },
        ],
        aoEscolher: (v) => ctx.sala.gravar({ r3: v }),
        devolutiva: (v) => ({
          final: { tom: "quase", texto: "A contagem final é a mesma nas duas. Contar melhor não ajuda: falta outro tipo de observação." },
          trocas: { tom: "sim", texto: "É a informação que a foto não tem. No laboratório também é preciso acompanhar a troca, por exemplo marcando alguns átomos para ver em que substância eles aparecem depois." },
          total: { tom: "quase", texto: "O total é doze nas duas, porque ninguém entra nem sai. Ele não separa as histórias." },
        })[v],
      }),
      escrita({ rotulo: "Explique com suas palavras por que uma foto não basta.", valor: e.texto3, aoMudar: (v) => ctx.sala.gravar({ texto3: v }) }));
    p.append(
      h("div", { class: "fila" }, escolha("Primeira", a, (v) => { a = v; comparar(); }), escolha("Segunda", b, (v) => { b = v; comparar(); })),
      lugar, depois,
      h("div", {}, moldado.proxima()));
    comparar();
  }

  // ---- parte 4 ----
  function concluir(p) {
    const e = ctx.sala.ler();
    encenar(COREOGRAFIAS.vaivem.ciclos);
    p.append(
      h("h2", {}, "O que você defende"),
      moldado.guia([
        { t: "Responda se o equilíbrio exige quantidades iguais.", ok: (x) => x.r4 != null },
        { t: "Teste a ideia numa garrafa fechada.", ok: (x) => x.fora != null },
        { t: "Escreva a sua conclusão, se quiser, e conclua a sala.", ok: (x) => x.concluida },
      ]),
      pergunta({
        texto: "Para haver equilíbrio, A e B precisam ter a mesma quantidade?",
        valor: e.r4,
        opcoes: [{ v: "sim", t: "Sim, metade em cada estado" }, { v: "nao", t: "Não. O que precisa ser igual é a rapidez nos dois sentidos" }],
        aoEscolher: (v) => ctx.sala.gravar({ r4: v }),
        devolutiva: (v) => v === "nao"
          ? { tom: "sim", texto: "No Vaivém havia 8 e 4. O que se igualava eram as passagens: duas em cada sentido, por ciclo." }
          : { tom: "quase", texto: "No Vaivém, a contagem ficou constante em 8 e 4, longe de metade. Eram as passagens que se igualavam: duas em cada sentido." },
      }),
      passo(2, escrita({ rotulo: "Como as quantidades podem ficar constantes se as transformações continuam?", valor: e.defesa, linhas: 4, aoMudar: (v) => ctx.sala.gravar({ defesa: v }) })),
      passo(2, criterios(["fala das passagens nos dois sentidos;", "distingue constante de parado;", "não exige quantidades iguais de A e B."])),
      passo(2, levarParaFora(ctx, {
        texto: "Uma garrafa de refrigerante está fechada há dias, sempre à mesma temperatura. A quantidade de gás carbônico dissolvida não muda mais. O que acontece com as moléculas de gás?",
        opcoes: [
          { v: "trocam", t: "Continuam entrando e saindo do líquido, no mesmo ritmo" },
          { v: "pararam", t: "Pararam de se mover entre o líquido e o ar da garrafa" },
          { v: "metade", t: "Ficaram metade no líquido e metade no ar" },
        ],
        devolutiva: (v) => ({
          trocam: { tom: "sim", texto: "É o Vaivém dentro da garrafa: tanto quanto sai do líquido, volta para ele. Ao abrir a tampa, o gás escapa, a volta diminui e as bolhas aparecem." },
          pararam: { tom: "quase", texto: "Essa é a cena Tudo parado. As moléculas continuam se movendo e cruzando a superfície nos dois sentidos. O que se iguala é o ritmo das passagens." },
          metade: { tom: "quase", texto: "Constante não quer dizer metade. No palco ficaram 8 e 4. Na garrafa, a proporção depende da temperatura e da pressão." },
        })[v],
      })),
      passo(3, dobra("O que a coreografia inventou", true,
        h("ul", { class: "limites" },
          h("li", {}, "O número fixo de passagens por ciclo é uma escolha da encenação. Nenhuma lei obriga um sistema a trocar de dois em dois."),
          h("li", {}, "Moléculas não dançam em ciclos sincronizados. As transformações acontecem a todo momento, ao acaso."),
          h("li", {}, "Os dois lados do palco servem para você enxergar. Num sistema real, A e B ficam misturados no mesmo espaço."),
          h("li", {}, "A proporção 8 e 4 vale só para esta cena. Cada equilíbrio tem a sua composição.")))),
      passo(3, encerramento({
        nome: "danca", ctx,
        conclusao: h("p", {}, "As quantidades ficam constantes porque, no equilíbrio, a transformação direta e a inversa ocorrem com a mesma velocidade: o que sai de cada estado é reposto. Constante não quer dizer parado, nem dividido ao meio. Para saber se há troca, não basta contar no fim. É preciso observar as passagens."),
      })),
      passo(2, dobra("Para ir além: o improviso e o caminho até o equilíbrio", false, improviso())));
  }

  function improviso() {
    const campo = h("input", { type: "number", id: "semente", min: 1, max: 999999, step: 1, valor: IMPROVISO.semente, class: "campo-num" });
    const lugar = h("div", { class: "painel", role: "status" });
    const COMECOS = { A: { A: 12, B: 0 }, meio: INICIAL, B: { A: 0, B: 12 } };
    let comeco = "A";
    let vezes = 100; // 12, 120 ou 1200 pessoas
    const rodar = () => {
      const semente = Math.min(999999, Math.max(1, Math.round(Number(campo.value)) || IMPROVISO.semente));
      campo.value = semente;
      const inicial = { A: COMECOS[comeco].A * vezes, B: COMECOS[comeco].B * vezes };
      const r = improvisar(inicial, { ...IMPROVISO, semente });
      const total = 12 * vezes;
      const pct = (v, c = 1) => num((100 * v) / total, c, c);
      const A = r.linhas.slice(IMPROVISO.descarte).map((l) => l.A);
      const [g1, g2] = graficosImproviso(r.linhas.slice(0, IMPROVISO.mostrar), inicial);
      trocar(lugar,
        h("figure", { class: "lente" }, h("figcaption", {}, "Quem está em A, em % do total"), h("div", { class: "grafico" }, g1)),
        h("figure", { class: "lente" },
          h("figcaption", {}, "Passagens por ciclo, em % do total: ", h("span", { class: "chave-ab" }, "de A para B"), " e ", h("span", { class: "chave-ba" }, "de B para A")),
          h("div", { class: "grafico" }, g2)),
        h("p", {}, comeco === "meio"
          ? "Começando em 8 e 4, as duas linhas de baixo já partem juntas. A contagem oscila em torno do mesmo lugar."
          : `No começo, quase só há passagens de ${comeco} para ${comeco === "A" ? "B" : "A"}, porque ${comeco} está cheio. Conforme o outro lado enche, as passagens de volta crescem. Quando as duas linhas se encontram, a contagem quase não muda mais, e as passagens continuam.`),
        h("p", {}, `Depois do ciclo ${IMPROVISO.descarte}, A ficou entre ${pct(Math.min(...A), 0)}% e ${pct(Math.max(...A), 0)}%. Em média, passaram ${pct(r.medias.ab)}% de A para B e ${pct(r.medias.ba)}% de B para A por ciclo. ${vezes === 1 ? "Com 12 pessoas, o acaso aparece muito. Experimente com 1200." : vezes === 10 ? "Com mais gente, a oscilação diminui." : "Com muita gente, a oscilação fica bem menor. Numa amostra real de matéria há bilhões de bilhões de partículas."}`));
    };
    rodar();
    return h("div", { class: "painel" },
      h("p", {}, `Aqui ninguém combina quantos vão passar. A cada ciclo, cada pessoa em A tem ${num(IMPROVISO.pAB * 100)}% de chance de passar a B, e cada pessoa em B tem ${num(IMPROVISO.pBA * 100)}% de passar a A. Mude o começo e veja aonde a cena chega.`),
      h("div", { class: "fila" },
        seletor("Como começa", [["A", "Todos em A"], ["meio", "8 e 4"], ["B", "Todos em B"]], comeco, (v) => { comeco = v; rodar(); }),
        seletor("Quantas pessoas", [[1, "12"], [10, "120"], [100, "1200 pessoas"]], vezes, (v) => { vezes = v; rodar(); })),
      lugar,
      h("div", { class: "fila" },
        h("label", { class: "junto", for: "semente" }, "Semente do acaso"), campo,
        h("button", { type: "button", class: "botao-2", onClick: rodar }, "Improvisar"),
        h("button", { type: "button", class: "botao-2", onClick: () => { campo.value = 1 + Math.floor(Math.random() * 9999); rodar(); } }, "Outra semente")),
      h("p", { class: "dica" }, "A mesma semente repete a mesma cena."));
  }

  // ---- montagem ----
  const moldado = moldura(raiz, ctx, {
    nome: "danca", titulo: "Dança do Equilíbrio",
    pergunta: "Como as quantidades podem ficar constantes se as transformações continuam?",
    palco: coluna,
    atalhos: { tocar: () => (relogio.tocando ? pausar() : tocar()), inicio: () => { pausar(); irPara(0); } },
    partes: [
      { id: "assistir", nome: "Assistir", montar: assistir },
      { id: "coreografar", nome: "Coreografar", montar: coreografar },
      { id: "historias", nome: "Duas histórias", montar: historias },
      { id: "concluir", nome: "Concluir", montar: concluir },
    ],
    aoTrocar: (id) => {
      aoEnsaiar = () => {};
      aoAndar = () => {};
      aoLevar = () => {};
      montando = false;
      palco.editar(id === "coreografar");
      faixa.hidden = id !== "coreografar";
      faixa.dataset.chave = "";
      const basico = [["tocar", "Toque no palco para começar", "toque"], ["esfregar", "Arraste pelo palco para ir e voltar no tempo", "arraste"]];
      dica.ensinar(id === "assistir" ? [["seguir", "Toque num bailarino para acompanhar", "toque"], ...basico]
        : id === "coreografar" ? [["levar", "Arraste alguém para o outro lado", "arraste"], ["ciclo", "Toque num ciclo para editar", "toque"], ...basico] : basico);
    },
  });
  moldado.iniciar();
  ctx.aoAjustar((o) => { if (o === "movimento") { palco.mostrar(relogio.posicao); palco.baile.acertar(); } });

  const aoEsconder = () => { if (document.hidden && relogio.tocando) pausar(); };
  document.addEventListener("visibilitychange", aoEsconder);
  return () => {
    seq.pausar();
    anim.desligar();
    emCena(false);
    moldado.destruir();
    palco.destruir();
    document.removeEventListener("visibilitychange", aoEsconder);
  };
}
