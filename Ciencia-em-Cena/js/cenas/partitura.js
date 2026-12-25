// Sala I: Partitura da Reação.

import { h, num, trocar, plural } from "../nucleo/dom.js";
import { pergunta, escrita, criterios, glossario, dobra, anunciar } from "../nucleo/acesso.js";
import { pref } from "../nucleo/progresso.js";
import { Relogio, Sequenciador } from "../nucleo/relogio.js";
import * as audio from "../nucleo/audio.js";
import { SERIES, DURACAO, COMPOSICAO_INICIAL, PASSO_EDITOR, VOZES, VELOCIDADES } from "../dados/partitura.js";
import { passagens, notasNoTrecho, taxaMedia, valorEm, moverPonto, validar, compararTrechos, ehAmostra, sortearDitado, conferirDitado } from "../motores/partitura.js";
import { moldura, encerramento, laco, reguaDoTempo, levarParaFora, emCena, passo, botaoTocar, barraDoPalco, dicaDeGesto } from "./comum.js";
import { Desenho, Frascos } from "./partitura-desenho.js";
import { Concerto } from "./partitura-concerto.js";

const PALAVRAS = [
  ["Produto P", "a substância que se forma na reação simulada. P não é uma substância real nomeada."],
  ["mmol", "milimol, uma medida da quantidade de matéria."],
  ["Δn", "o tamanho de cada passo contado. Aqui, uma nota a cada 1 mmol a mais de P."],
  ["Taxa média de aparecimento de P", "quanto produto apareceu dividido pelo tempo que levou."],
  ["Interpolar", "estimar um valor entre dois pontos dados. Aqui, seguindo uma linha reta entre eles."],
];

const PALPITES = {
  mesmo: "Dez notas no mesmo ritmo nas duas",
  diferente: "Dez notas em cada uma, com ritmos diferentes",
  naosei: "Ainda não sei",
};

function composicaoGuardada(v) {
  const bom = Array.isArray(v) && v.length === 4 && v.every((p, i) => p?.t === COMPOSICAO_INICIAL[i].t && Number.isFinite(p.n))
    && v[0].n === 0 && v[3].n === 10 && validar(v);
  return bom ? v : COMPOSICAO_INICIAL.map((p) => ({ ...p }));
}

export function montar(raiz, ctx) {
  const guardado = ctx.sala.ler();
  let composicao = composicaoGuardada(guardado.composicao);
  const historico = [];
  let ouvir = "juntas"; // "juntas" ou o id de uma série
  let trecho = [0, DURACAO];
  let aoMudarDados = () => {}; // o painel aberto se atualiza por aqui

  // ---- relógio único da sala ----
  const relogio = new Relogio({ fim: DURACAO });
  const desenho = new Desenho({
    aoMover: editar,
    aoTocar: () => tocarOuPausar(),
    aoEsfregar: (t, fase) => {
      if (fase === "fim") { dica.cumprir("esfregar"); return; }
      if (fase === "mover") { esfregar(t); return; }
      audio.ativar();
      if (relogio.tocando) { seq.pausar(); pintarTocar(); }
      trechoInteiro();
    },
    aoTrecho: (a, b, soltou) => {
      if (relogio.tocando) { seq.pausar(); pintarTocar(); }
      escolherTrecho(a, b);
      irPara(a);
      if (b - a <= 10) ctx.sala.gravar({ viuTrecho: true });
      if (soltou) { dica.cumprir("janela"); tocarOuPausar(); } // soltou a barra: já ouve o trecho
    },
    aoSolo: (id) => { dica.cumprir("solo"); ouvirSo(id); },
  });
  const dica = dicaDeGesto(ctx);
  const frascos = new Frascos([SERIES.A, SERIES.B]);
  let ditado = null; // curva escondida em jogo
  const seq = new Sequenciador({
    relogio,
    aoPassar: (e) => { desenho.bater(e.serie + e.k); contagem(); },
    agendar: (e, atraso) => audio.nota({ ...VOZES[e.voz], atraso, ganho: 0.9 }),
    cancelar: audio.cancelarFuturas,
  });
  const anim = laco(() => {
    const q = seq.passo();
    desenho.mover(q.posicao);
    contagem(q.posicao);
    if (q.terminou) { pintarTocar(); marcarEscuta(); }
    return relogio.tocando;
  });

  const series = () => {
    const lista = moldado?.atual() === "compor"
      ? [
        ditado
          ? { id: "E", letra: "?", nome: "Ditado", pontos: ditado.pontos, voz: "A", segredo: !ditado.aberto }
          : { id: "E", letra: "Ex", nome: "Exemplo", pontos: COMPOSICAO_INICIAL, voz: "A" },
        { id: "C", letra: "Sua", nome: "Sua composição", pontos: composicao, voz: "C" },
      ]
      : [{ ...SERIES.A, voz: "A" }, { ...SERIES.B, voz: "B" }];
    return lista.map((q) => ({ ...q, apagada: ouvir !== "juntas" && ouvir !== q.id, fios: ouvir === q.id }));
  };

  function atualizar() {
    const parte = moldado.atual();
    const cego = parte === "escutar" && ctx.sala.ler().r1 == null;
    const qs = series();
    desenho.definir({
      series: qs, grafico: parte !== "escutar", cego, trecho, janela: parte === "ler", solo: ouvir === "juntas" ? null : ouvir,
      alcas: parte === "compor" ? { serie: "C", indices: [1, 2] } : null,
    });
    concerto.definir({ regente: parte === "escutar" });
    seq.definirEventos(qs.filter((q) => !q.apagada).flatMap((q) => passagens(q.pontos).map((e) => ({ ...e, serie: q.id, voz: q.voz }))));
    contagem();
    aoMudarDados();
  }

  // ---- controles ----
  const bTocar = botaoTocar(() => tocarOuPausar());
  const placar = h("p", { class: "placar" });
  const regua = reguaDoTempo({ rotulo: "Posição na música", fim: DURACAO, dizer: (t) => `${num(t, 1)} segundos`, aoIr: (t) => { if (relogio.tocando) irPara(t); else esfregar(t); } });
  const controles = barraDoPalco("Reprodução", ctx, {
    tocar: bTocar.el, regua: regua.el,
    mais: [
      h("button", { type: "button", class: "botao-2", onClick: () => irPara(trecho[0]) }, "Voltar ao início"),
      h("label", { class: "junto" }, "Velocidade ",
        h("select", { onChange: (e) => seq.velocidade(Number(e.target.value)) },
          VELOCIDADES.map((v) => h("option", { value: v.v, selected: v.v === 1 }, v.rotulo)))),
      h("label", { class: "junto" },
        h("input", { type: "checkbox", onChange: (e) => { relogio.laco = e.target.checked; } }), " Repetir")],
  });

  function pintarTocar() { emCena(relogio.tocando); bTocar.pintar(relogio.tocando); }

  /** Leva o cursor a um instante, dentro do trecho escolhido. */
  function irPara(t) {
    const p = Math.min(trecho[1], Math.max(trecho[0], t));
    seq.ir(p);
    desenho.mover(p);
    contagem(p);
  }

  /** Leva a luz pela mão: cada nota que ela cruza soa, na ida e na volta. */
  function esfregar(t) {
    const de = relogio.posicao;
    irPara(t);
    const ate = relogio.posicao;
    const [a, b] = de < ate ? [de, ate] : [ate, de];
    const cruzadas = seq.eventos.filter((e) => e.t > a && e.t <= b);
    for (const e of cruzadas.slice(-6)) { // um puxão rápido não vira um estrondo
      desenho.bater(e.serie + e.k);
      audio.nota({ ...VOZES[e.voz], ganho: 0.7 });
    }
    for (const e of cruzadas) desenho.revelar(e.serie + e.k);
  }

  /** Só uma série, ou as duas. A música não para. */
  function ouvirSo(v) {
    const tocava = relogio.tocando;
    seq.pausar();
    ouvir = v;
    atualizar();
    if (tocava) { seq.tocar(); anim.ligar(); }
    pintarTocar();
  }

  /** Ouviu até o fim do trecho: é isso que o guia da parte espera. */
  function marcarEscuta() {
    const parte = moldado.atual();
    if (parte === "escutar" && ouvir === "juntas") ctx.sala.gravar({ ouviu: true });
    if (parte === "ler" && trecho[1] - trecho[0] < DURACAO) ctx.sala.gravar({ ouviuTrecho: true });
    if (parte === "compor" && ouvir !== "E" && JSON.stringify(composicao) !== JSON.stringify(COMPOSICAO_INICIAL)) ctx.sala.gravar({ ouviuMinha: true });
    aoOuvir();
  }
  let aoOuvir = () => {};

  function tocarTrecho(a, b, quem = "juntas") {
    seq.pausar();
    ouvir = quem;
    escolherTrecho(a, b);
    irPara(a);
    if (window.innerWidth <= 900) desenho.el.scrollIntoView({ block: "center" });
    tocarOuPausar();
  }

  function tocarOuPausar() {
    if (relogio.tocando) seq.pausar();
    else {
      // a faixa do trecho fica à vista até o próximo toque, que volta à música inteira
      if (relogio.posicao >= trecho[1] && trechoInteiro()) irPara(0);
      audio.ativar();
      ctx.sala.gravar({});
      dica.cumprir("tocar");
      seq.tocar();
      desenho.mover(relogio.posicao);
      anim.ligar();
    }
    pintarTocar();
  }

  function contagem(pos = relogio.posicao) {
    regua.pintar(pos);
    frascos.mostrar(["A", "B"].map((id) => (ouvir === "juntas" || ouvir === id ? notasNoTrecho(passagens(SERIES[id].pontos), 0, pos).length : 0)), relogio.tocando);
    placar.textContent = series().filter((q) => !q.apagada).map((q) => {
      const n = notasNoTrecho(passagens(q.pontos), trecho[0], pos).length;
      return `${q.nome}: ${plural(n, "nota", "notas")}`;
    }).join("   ");
  }

  /** Fora de "Ler a curva" não há barra de trecho: um trecho tocado como evidência não pode ficar preso. */
  function trechoInteiro() {
    if (moldado.atual() === "ler" || trecho[1] - trecho[0] === DURACAO) return false;
    const p = relogio.posicao;
    escolherTrecho(0, DURACAO);
    irPara(p);
    return true;
  }

  function escolherTrecho(a, b) {
    trecho = [a, b];
    seq.trecho(a, b);
    atualizar();
    desenho.mover(relogio.posicao);
  }

  // ---- editor ----
  let antesDoGesto = null;
  function editar(i, n, fase, solto = false) {
    if (fase === "inicio") { antesDoGesto = composicao; return; }
    if (fase === "fim") {
      if (antesDoGesto && JSON.stringify(antesDoGesto) !== JSON.stringify(composicao)) {
        historico.push(antesDoGesto);
        ctx.sala.gravar({ composicao });
        aoMudarDados();
        dica.cumprir("curva");
        if (solto) { seq.pausar(); tocarTrecho(0, DURACAO, "C"); } // soltou o ponto: já ouve o que fez
      }
      antesDoGesto = null;
      return;
    }
    const nova = moverPonto(composicao, i, n, PASSO_EDITOR);
    if (JSON.stringify(nova) === JSON.stringify(composicao)) return;
    trocarComposicao(nova);
  }
  function trocarComposicao(nova) {
    const tocava = relogio.tocando;
    seq.pausar(); // as notas já agendadas pertenciam à curva antiga
    composicao = nova;
    atualizar();
    if (tocava) seq.tocar();
    pintarTocar();
  }

  // ---- parte 1 ----
  function escutar(p) {
    const e = ctx.sala.ler();
    const volta = h("p", { class: "nota-direcao", role: "status" });
    const voltaAoPalpite = () => {
      const g = ctx.sala.ler();
      volta.hidden = !(g.ouviu && g.palpite);
      if (volta.hidden) return;
      p.querySelector(".pergunta .retorno")?.replaceChildren(); // o palpite já foi conferido
      volta.textContent = g.palpite === "mesmo"
        ? "Você esperava o mesmo ritmo. A quantidade de notas foi a mesma, dez e dez. E o espaço entre elas, foi igual?"
        : g.palpite === "diferente"
          ? "Você esperava ritmos diferentes, e foi o que soou. Agora descreva a diferença: onde cada série aperta as notas?"
          : "Antes de ouvir, você não tinha certeza. Agora compare: onde cada série aperta as notas?";
    };
    voltaAoPalpite();
    aoOuvir = voltaAoPalpite;
    const deNovo = { rotulo: "Ouvir só de 0 a 5 s", fazer: () => tocarTrecho(0, 5) };
    const A = passagens(SERIES.A.pontos);
    const B = passagens(SERIES.B.pontos);
    const lista = (ev) => ev.map((x) => num(x.t, 1)).join(" s; ") + " s";
    p.append(
      h("h2", {}, "Duas reações, o mesmo total"),
      h("p", {}, "A e B formam o mesmo produto P durante 20 segundos. Cada nota marca mais 1 mmol de P, e os dois frascos terminam com 10 mmol."),
      moldado.guia([
        { t: "Dê um palpite antes de ouvir.", ok: (x) => x.palpite != null || x.r1 != null },
        { t: "Toque na folha e ouça as duas séries até o fim. Repare no espaço entre as notas.", ok: (x) => x.ouviu },
        { t: "Responda qual foi mais rápida no começo.", ok: (x) => x.r1 != null },
      ]),
      pergunta({
        texto: "Se as duas terminam com 10 mmol em 20 s, o que você espera ouvir?",
        valor: e.palpite,
        opcoes: Object.entries(PALPITES).map(([v, t]) => ({ v, t })),
        aoEscolher: (v) => { ctx.sala.gravar({ palpite: v }); voltaAoPalpite(); },
        devolutiva: () => (ctx.sala.ler().ouviu ? null : { tom: "nota", texto: "Palpite guardado. Agora toque e compare." }),
      }),
      volta,
      h("p", { class: "dica", "data-passo": 2 }, "As notas representam dados simulados. Elas não são o som de moléculas. O som agudo indica a série A e o grave, a série B, mais nada."),
      passo(3, pergunta({
        texto: "Entre 0 e 5 s, qual série formou produto mais rapidamente?",
        valor: e.r1,
        opcoes: [{ v: "A", t: "Série A" }, { v: "B", t: "Série B" }, { v: "igual", t: "As duas igualmente" }],
        aoEscolher: (v) => { ctx.sala.gravar({ r1: v }); atualizar(); pe.hidden = false; },
        devolutiva: (v) => ({
          A: { tom: "sim", texto: "As batidas mostram isso. Até 5 s, A tocou 4 notas e B tocou 1. Cada nota vale 1 mmol, então A formou mais produto no mesmo tempo." },
          B: { tom: "quase", texto: "Conte de novo só até 5 s: A tocou 4 notas e B tocou 1. As notas de B se apertam mais tarde, perto do fim.", acao: deNovo },
          igual: { tom: "quase", texto: "O total em 20 s é igual. Até 5 s, porém, A tocou 4 notas e B tocou 1. No começo, A formou produto mais rapidamente.", acao: deNovo },
        })[v],
      })),
      passo(3, dobra("Ler as batidas em texto", false,
        h("p", {}, h("strong", {}, "A: "), lista(A), "."),
        h("p", {}, h("strong", {}, "B: "), lista(B), "."),
        h("p", { class: "dica" }, "Valores com uma casa decimal. Não há nota em 0 s, porque nada tinha se formado ainda."))));
    const pe = h("div", {}, moldado.proxima());
    pe.hidden = e.r1 == null;
    p.append(pe, glossario(PALAVRAS));
  }

  // ---- parte 2 ----
  function ler(p) {
    const e = ctx.sala.ler();
    const guiado = pref().guiado;
    const leitura = h("div", { class: "leitura", role: "status" });
    aoMudarDados = () => {
      const [a, b] = trecho;
      const linhas = ["A", "B"].map((id) => {
        const pts = SERIES[id].pontos;
        const n = notasNoTrecho(passagens(pts), a, b).length;
        const dn = valorEm(pts, b) - valorEm(pts, a);
        const aprox = !(ehAmostra(pts, a) && ehAmostra(pts, b));
        return { id, n, dn, taxa: taxaMedia(pts, a, b), aprox };
      });
      trocar(leitura,
        h("p", {}, `De ${a} a ${b} s: `, linhas.map((l, i) => [i ? " " : "", h("strong", {}, `${l.id} tocou ${plural(l.n, "nota", "notas")}`), i ? "." : " e"])),
        h("details", { class: "dobra contas", open: contasAbertas },
          h("summary", { onClick: () => { contasAbertas = !contasAbertas; } }, "Taxa média de aparecimento de P"),
          linhas.map((l) => h("p", { class: "conta" },
            h("strong", {}, `${l.id}: `), `${num(l.dn)} mmol ÷ ${b - a} s = ${num(l.taxa, 2, 1)} mmol/s`)),
          linhas.some((l) => l.aprox) && h("p", { class: "dica" }, "O início ou o fim do trecho não é um instante medido na tabela. A quantidade ali foi interpolada.")));
    };
    let contasAbertas = !guiado;

    p.append(
      h("h2", {}, "De onde vem cada nota"),
      h("p", {}, "Agora a curva está à vista. Quando ela sobe mais 1 mmol, uma nota desce até a pauta. Onde a curva é mais inclinada, as notas ficam mais próximas."),
      moldado.guia([
        { t: "Na barra embaixo da folha, puxe a ponta direita até 5 s. Compare a altura dos dois triângulos.", ok: (x) => x.viuTrecho },
        { t: "Ouça esse trecho até o fim. É o som dessa inclinação.", ok: (x) => x.ouviuTrecho },
        { t: "Responda qual série foi mais rápida no fim.", ok: (x) => x.r2 != null },
      ]),
      leitura,
      passo(2, pergunta({
        texto: "Compare com o trecho final. Entre 15 e 20 s, qual série formou produto mais rapidamente?",
        valor: e.r2,
        opcoes: [{ v: "A", t: "Série A" }, { v: "B", t: "Série B" }, { v: "igual", t: "As duas igualmente" }],
        aoEscolher: (v) => { ctx.sala.gravar({ r2: v }); escolherTrecho(15, 20); },
        devolutiva: (v) => v === "B"
          ? { tom: "sim", texto: "No fim a situação se inverte: B formou 4 mmol em 5 s, e A formou 1 mmol. No gráfico, a curva de B é a mais inclinada nesse trecho." }
          : { tom: "quase", texto: "Toque o trecho de 15 a 20 s: B tem 4 notas e A tem 1. No fim, a curva de B é a mais inclinada.", acao: { rotulo: "Ouvir de 15 a 20 s", fazer: () => tocarTrecho(15, 20) } },
      })),
      passo(3, escrita({
        rotulo: "Como o total pode ser igual se as taxas são diferentes?",
        valor: e.texto2, aoMudar: (v) => ctx.sala.gravar({ texto2: v }),
      })),
      passo(3, criterios(["compara dois trechos de tempo, não só o fim;", "usa as notas ou a inclinação da curva como indício;", "separa quantidade formada de rapidez."])),
      h("p", { class: "achado", "data-passo": 9 }, "Os silêncios de B são os de A lidos de trás para a frente. Na música, isso se chama retrógrado. A soma é a mesma, e a história é outra."),
      dobra("Tabela: o que é dado e o que é interpolado", !guiado, tabelaDados(), tabelaNotas()),
      h("div", {}, moldado.proxima()),
      glossario(PALAVRAS));
  }

  // ---- parte 3 ----
  function compor(p) {
    const lugar = h("div", {});
    const desfazer = h("button", { type: "button", class: "ligacao", onClick: () => { const v = historico.pop(); if (v) { trocarComposicao(v); ctx.sala.gravar({ composicao }); anunciar("Última mudança desfeita."); } } }, "Desfazer");
    const voltar = h("button", {
      type: "button", class: "ligacao",
      onClick: () => { historico.push(composicao); trocarComposicao(COMPOSICAO_INICIAL.map((q) => ({ ...q }))); ctx.sala.gravar({ composicao }); anunciar("De volta ao exemplo."); },
    }, "Voltar ao exemplo");

    aoMudarDados = () => {
      desfazer.disabled = !historico.length;
      const ev = passagens(composicao);
      const passos = ev.map((x, i) => x.t - (i ? ev[i - 1].t : 0));
      const c = compararTrechos(COMPOSICAO_INICIAL, composicao, [0, 5, 15, 20]);
      voltar.disabled = c.every((z) => z.taxaAntes === z.taxaDepois);
      const mexeu = !c.every((z) => z.taxaAntes === z.taxaDepois);
      const metas = [
        ["Notas sempre no mesmo passo", Math.max(...passos) - Math.min(...passos) < 1e-6],
        ["Silêncio entre 5 e 15 s", c[1].depois === 0],
        ["Final mais rápido que o começo", c[2].taxaDepois > c[0].taxaDepois],
      ];
      if (mexeu && !ctx.sala.ler().mexeu) ctx.sala.gravar({ mexeu: true });
      if (metas.some(([, ok]) => ok) && !ctx.sala.ler().meta) ctx.sala.gravar({ meta: true });
      trocar(lugar,
        h("ul", { class: "metas" }, metas.map(([t, ok]) => h("li", { class: ok ? "ok" : null }, t, h("span", {}, ok ? "conseguiu" : "ainda não")))),
        h("div", { class: "rolagem" }, h("table", {},
          h("caption", {}, "O que mudou em relação ao exemplo. O trecho do meio dura o dobro."),
          h("thead", {}, h("tr", {}, ["Trecho", "Notas", "Taxa média (mmol/s)"].map((t) => h("th", { scope: "col" }, t)))),
          h("tbody", {}, c.map((z) => h("tr", {},
            h("th", { scope: "row" }, `${z.ini} a ${z.fim} s`),
            h("td", {}, z.antes === z.depois ? `${z.depois}, igual` : `${z.antes} → ${z.depois}`),
            h("td", {}, z.taxaAntes === z.taxaDepois ? `${num(z.taxaDepois)}, igual` : `${num(z.taxaAntes)} → ${num(z.taxaDepois)}`)))))));
    };

    p.append(
      h("h2", {}, "Componha uma curva"),
      h("p", {}, "Puxe os dois círculos do gráfico, em 5 s e em 15 s, e solte para ouvir. Com o teclado, use as setas. O começo e o fim ficam presos, então toda composição termina com 10 mmol e dez notas."),
      moldado.guia([
        { t: "Mova um ponto e veja as notas mudarem de lugar.", ok: (x) => x.mexeu },
        { t: "Ouça a sua composição até o fim. Toque na folha se ela parou.", ok: (x) => x.ouviuMinha },
        { t: "Cumpra um dos três pedidos da lista.", ok: (x) => x.meta },
      ]),
      h("p", { class: "dica" }, "A curva nunca desce, porque aqui o produto só se acumula."),
      h("div", { class: "fila" }, desfazer, voltar),
      passo(2, h("div", { class: "painel" }, h("h3", {}, "Experimente compor"), lugar)),
      passo(3, blocoDitado()),
      h("div", {}, moldado.proxima()),
      glossario(PALAVRAS));
  }

  // ---- ditado: do ouvido para a curva ----
  function blocoDitado() {
    const el = h("div", { class: "fora ditado" });
    const retorno = h("div", { role: "status" });
    const MAIS = { igual: "igual ao ditado", mais: "o ditado tem mais notas aqui", menos: "o ditado tem menos notas aqui" };
    const recomecar = () => { atualizar(); irPara(0); };
    const comecar = () => {
      seq.pausar();
      pintarTocar();
      ditado = { pontos: sortearDitado(Math.random, COMPOSICAO_INICIAL, [composicao, ...(ditado ? [ditado.pontos] : [])]), aberto: false, vezes: 0 };
      ouvir = "E";
      trocar(retorno);
      recomecar();
      desenhar();
      tocarTrecho(0, DURACAO, "E");
      anunciar("Ditado novo. Ouça e desenhe a curva.");
    };
    const conferir = () => {
      const r = conferirDitado(ditado.pontos, composicao);
      ditado.vezes++;
      if (r.certo) {
        ditado.aberto = true;
        ctx.sala.gravar({ ditados: (ctx.sala.ler().ditados ?? 0) + 1 });
        recomecar();
        desenhar();
      }
      trocar(retorno,
        h("p", { class: `devolutiva ${r.certo ? "sim" : "quase"}` }, r.certo
          ? `Você desenhou a curva de ouvido${ditado.vezes > 1 ? `, em ${ditado.vezes} tentativas` : " na primeira tentativa"}. O espaço entre as notas bastou para achar a inclinação de cada trecho.`
          : "Ainda não. Compare trecho por trecho:"),
        !r.certo && h("ul", { class: "metas" }, r.trechos.map((t) => h("li", { class: t.dica === "igual" ? "ok" : null }, `${t.ini} a ${t.fim} s`, h("span", {}, MAIS[t.dica])))));
    };
    function desenhar() {
      trocar(el,
        h("h3", {}, "Ditado musical"),
        h("p", {}, ditado ? "Ouça quantas vezes quiser. Mova os dois pontos até a sua composição soar igual." : "Uma curva escondida vai tocar. Desenhe a curva só pelo que você ouve."),
        h("div", { class: "fila" },
          ditado && !ditado.aberto
            ? [
              h("button", { type: "button", class: "botao", onClick: conferir }, "Conferir"),
              h("button", { type: "button", class: "botao-2", onClick: () => tocarTrecho(0, DURACAO, "E") }, "Ouvir o ditado"),
              h("button", { type: "button", class: "ligacao", onClick: () => { ditado.aberto = true; trocar(retorno, h("p", { class: "devolutiva" }, "Esta era a curva. Compare a inclinação de cada trecho com o que você ouviu.")); recomecar(); desenhar(); } }, "Mostrar a curva"),
            ]
            : [
              h("button", { type: "button", class: "botao-2", onClick: comecar }, ditado ? "Outro ditado" : "Começar um ditado"),
              ditado && h("button", { type: "button", class: "ligacao", onClick: () => { ditado = null; trocar(retorno); recomecar(); desenhar(); } }, "Voltar ao exemplo do app"),
            ]),
        retorno);
    }
    desenhar();
    return el;
  }

  // ---- parte 4 ----
  function concluir(p) {
    const e = ctx.sala.ler();
    p.append(
      h("h2", {}, "O que você defende"),
      h("p", {}, "Volte à pergunta da sala: se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas?"),
      moldado.guia([
        { t: "Teste a ideia numa situação nova.", ok: (x) => x.fora != null },
        { t: "Escreva a sua conclusão, se quiser, e conclua a sala.", ok: (x) => x.concluida },
      ]),
      levarParaFora(ctx, {
        texto: "Dois comprimidos efervescentes iguais, um inteiro e um triturado, vão para copos iguais de água. No fim, os dois liberam a mesma quantidade de gás. O que você espera no começo?",
        opcoes: [
          { v: "triturado", t: "O triturado libera gás mais rapidamente" },
          { v: "iguais", t: "Os dois liberam no mesmo ritmo, já que o total é igual" },
          { v: "nada", t: "Não dá para dizer nada antes do fim" },
        ],
        devolutiva: (v) => ({
          triturado: { tom: "sim", texto: "O pó tem mais superfície em contato com a água, então forma mais gás por segundo no começo. É como a série A: aperta as notas cedo e chega ao mesmo total." },
          iguais: { tom: "quase", texto: "Foi o que A e B desmentiram: totais iguais, ritmos diferentes. O comprimido triturado tem mais superfície em contato com a água e começa mais rápido." },
          nada: { tom: "quase", texto: "O total só aparece no fim, mas o ritmo dá para acompanhar desde o começo, contando o gás a cada intervalo. O triturado começa mais rápido, porque tem mais superfície em contato com a água." },
        })[v],
      }),
      h("p", { class: "dica", "data-passo": 2 }, "As duas frases são opcionais. Elas vão para o seu caderno."),
      passo(2, escrita({ rotulo: "Meu indício foi…", valor: e.indicio, linhas: 2, aoMudar: (v) => ctx.sala.gravar({ indicio: v }) })),
      passo(2, escrita({ rotulo: "Só o total final não mostra…", valor: e.total, linhas: 2, aoMudar: (v) => ctx.sala.gravar({ total: v }) })),
      passo(2, criterios(["cita algo que você ouviu, viu ou calculou;", "diz em que intervalo de tempo isso vale."])),
      passo(2, encerramento({
        nome: "partitura", ctx,
        conclusao: h("p", {}, "Não necessariamente. A e B chegaram a 10 mmol em 20 s, com a mesma taxa média no intervalo inteiro (0,5 mmol/s). Entre 0 e 5 s, A teve 0,8 mmol/s e B, 0,2 mmol/s. No fim, inverteu. O total diz quanto se formou. Para saber como se formou, é preciso acompanhar o caminho."),
      })),
      passo(2, dobra("Para ir além: taxa de aparecimento e taxa da reação", false,
        h("p", {}, "Aqui medimos a taxa média de aparecimento de um produto, em mmol/s. A taxa da reação também leva em conta os coeficientes da equação química, para valer o mesmo número qualquer que seja a espécie acompanhada. E quantidade, em mmol, não é concentração, que depende do volume."))));
  }

  // ---- montagem ----
  const concertoEl = h("div", { class: "concerto com-dica" }, desenho.el, dica.el, frascos.el);
  const concerto = new Concerto(concertoEl, { desenho, frascos, tocando: () => relogio.tocando });
  desenho.aoDesenhar = () => concerto.montar();
  desenho.aoAndar = () => concerto.pedir();
  ctx.aoAjustar((o) => { if (o === "movimento") concerto.acertar(); });
  const palco = h("div", { class: "palco-partitura" },
    concertoEl,
    placar, controles,
    h("p", { class: "chave" }, h("span", { class: "cheia" }), " nota em instante dado ", h("span", { class: "vazada" }), " instante interpolado"));
  let moldado = null;
  moldado = moldura(raiz, ctx, {
    nome: "partitura", titulo: "Partitura da Reação",
    pergunta: "Se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas?",
    palco,
    atalhos: { tocar: () => tocarOuPausar(), inicio: () => irPara(trecho[0]) },
    partes: [
      { id: "escutar", nome: "Escutar", montar: escutar },
      { id: "ler", nome: "Ler a curva", montar: ler },
      { id: "compor", nome: "Compor", montar: compor },
      { id: "concluir", nome: "Concluir", montar: concluir },
    ],
    aoTrocar: (id) => {
      seq.pausar();
      aoMudarDados = () => {};
      aoOuvir = () => {};
      ditado = null;
      frascos.el.hidden = id !== "escutar";
      placar.classList.toggle("so-leitor", id === "escutar"); // os frascos já mostram a contagem
      dica.ensinar({
        escutar: [["tocar", "Toque na folha para ouvir", "toque"], ["esfregar", "Arraste a luz: as notas soam por onde ela passa", "arraste"], ["solo", "Toque na letra A ou B para ouvir só uma", "toque"]],
        ler: [["janela", "Puxe uma ponta da barra para escolher o trecho", "arraste"]],
        compor: [["curva", "Puxe um círculo da curva e solte para ouvir", "arraste"]],
        concluir: [["tocar", "Toque na folha para ouvir", "toque"]],
      }[id]);
      ouvir = "juntas";
      trecho = [0, DURACAO];
      seq.trecho(0, DURACAO);
      seq.ir(0);
      desenho.esquecer();
      desenho.pos = 0;
      pintarTocar();
      queueMicrotask(atualizar); // depois que o painel registrar aoMudarDados
    },
  });
  moldado.iniciar();

  const aoEsconder = () => { if (document.hidden && relogio.tocando) { seq.pausar(); pintarTocar(); } };
  document.addEventListener("visibilitychange", aoEsconder);

  return () => {
    seq.pausar();
    anim.desligar();
    moldado.destruir();
    concerto.parar();
    emCena(false);
    desenho.destruir();
    document.removeEventListener("visibilitychange", aoEsconder);
  };
}

function tabelaDados() {
  return h("div", { class: "rolagem" }, h("table", {},
    h("caption", {}, "Dados da simulação: quantidade acumulada de P, em mmol"),
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, "Tempo"), SERIES.A.pontos.map((q) => h("th", { scope: "col" }, `${q.t} s`)))),
    h("tbody", {}, ["A", "B"].map((id) => h("tr", {}, h("th", { scope: "row" }, id), SERIES[id].pontos.map((q) => h("td", {}, q.n)))))));
}

function tabelaNotas() {
  const a = passagens(SERIES.A.pontos);
  const b = passagens(SERIES.B.pontos);
  const cel = (e) => h("td", {}, `${num(e.t)} s`, h("span", { class: "origem" }, e.interpolado ? " interpolado" : " dado"));
  return h("div", { class: "rolagem" }, h("table", {},
    h("caption", {}, "Instante de cada nota. Entre dois pontos dados, supomos uma linha reta. Exemplo: em A, P vai de 0 a 4 mmol em 5 s, então 3 mmol são atingidos em 3,75 s."),
    h("thead", {}, h("tr", {}, ["Nota", "Série A", "Série B"].map((t) => h("th", { scope: "col" }, t)))),
    h("tbody", {}, a.map((e, i) => h("tr", {}, h("th", { scope: "row" }, `${e.nivel} mmol`), cel(e), cel(b[i]))))));
}
