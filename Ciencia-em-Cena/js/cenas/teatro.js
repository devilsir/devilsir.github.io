// Sala III: As Testemunhas do Frio. Peça em três cenas; quem visita é a direção.

import { h, num, trocar } from "../nucleo/dom.js";
import { pergunta, escrita, criterios, glossario, dobra, anunciar } from "../nucleo/acesso.js";
import { Relogio } from "../nucleo/relogio.js";
import * as audio from "../nucleo/audio.js";
import { MODELO, ENSAIOS, DURACOES, DEPOIMENTO, PERGUNTAS, falaDoToque, CARTOES, TIPOS, CONTRAPROVAS, RESPOSTAS } from "../dados/teatro.js";
import { Bancada, contato } from "../motores/contato.js";
import { autoriza, julgar, VEREDITOS } from "../motores/veredito.js";
import { moldura, encerramento, seletor, laco, levarParaFora, passo, reguaDoTempo, dicaDeGesto } from "./comum.js";
import { arrastar } from "../nucleo/gestos.js";
import { Cena, Mesa, NOMES } from "./teatro-palco.js";

const PALAVRAS = [
  ["Temperatura", "o que o termômetro informa sobre o lugar em que encosta, em graus Celsius."],
  ["Sensação térmica do toque", "o que a pessoa sente ao encostar. Depende da pele, do objeto e do contato."],
  ["Calor", "energia que passa de um corpo mais quente para outro mais frio. É medida em joules (J)."],
  ["Termômetro de contato", "instrumento que precisa encostar e esperar um pouco para marcar."],
  ["Inferência", "conclusão tirada a partir do que se observou."],
];

const obj = (v) => (v && typeof v === "object" ? v : {});
const CURTO = { metal: "a de metal", madeira: "a de pau" };

export function montar(raiz, ctx) {
  const ev = () => {
    const e = obj(ctx.sala.ler().ev);
    return { ...e, antes: obj(e.antes), depois: obj(e.depois), energia: obj(e.energia) };
  };
  const registrar = (mudancas) => {
    const atual = ev();
    const novo = { ...atual, ...mudancas };
    const ordem = [...(ctx.sala.ler().ordem ?? [])];
    for (const p of pecas(novo)) if (!ordem.includes(p.id)) ordem.push(p.id);
    ctx.sala.gravar({ ev: novo, ordem });
  };

  const cena = new Cena();
  const mesa = new Mesa();
  const palco = h("div", { class: "palco-teatro" });
  const dica = dicaDeGesto(ctx);
  let emPalco = null;
  const encenar = (x) => {
    if (emPalco !== x) { emPalco?.sair(); emPalco = x; trocar(palco, x.el); x.entrar(); }
    x.lugarDica.append(dica.el);
  };
  let limpar = () => {};

  // ---------- Cena 1: Depoimento ----------
  function depoimento(p) {
    encenar(cena);
    let i = Math.min(DEPOIMENTO.length - 1, Math.max(0, ctx.sala.ler().fala ?? 0));
    const ultima = DEPOIMENTO.length - 1;
    const regua = reguaDoTempo({ rotulo: "Falas da cena", fim: ultima, passo: 1, dizer: (t) => `fala ${Math.round(t) + 1} de ${DEPOIMENTO.length}`, aoIr: (t) => ir(Math.round(t)) });
    const conta = h("span", { class: "conta-fala" });
    trocar(cena.acoes, regua.el, conta);
    dica.ensinar([["seguir-fala", "Toque na cena para ouvir a próxima fala", "toque"]]);

    const bloco = h("div", { class: "painel" });
    function ir(n) {
      i = Math.min(DEPOIMENTO.length - 1, Math.max(0, n));
      cena.dizer(DEPOIMENTO[i]);
      regua.pintar(i);
      const fim = i === ultima;
      if (i > 0) dica.cumprir("seguir-fala");
      if (fim) {
        dica.ensinar([["perguntar", "Toque em Nair ou em Tomé para perguntar", "toque"]]);
        cena.aoToque("Perguntar a quem ainda não respondeu", perguntarA);
      } else cena.aoToque("Próxima fala", () => ir(i + 1));
      conta.textContent = `${i + 1} de ${DEPOIMENTO.length}`;
      ctx.sala.gravar({ fala: Math.max(i, ctx.sala.ler().fala ?? 0) });
      if (i >= 1) registrar({ relato: true });
      if (fim) {
        bloco.hidden = false;
      }
    }

    /** Tocar numa testemunha faz a ela a próxima pergunta que falta. */
    function perguntarA(quem) {
      const q = PERGUNTAS.find((x) => (!quem || x.para === quem) && !feitas.has(x.id)) ?? PERGUNTAS.filter((x) => !quem || x.para === quem).at(-1);
      dica.cumprir("perguntar");
      perguntar(q);
    }
    function perguntar(q) {
      feitas.add(q.id);
      ctx.sala.gravar({ perguntas: [...feitas] });
      registrar({ [q.id]: true });
      cena.dizer({ quem: q.para, texto: q.resposta, gesto: q.id === "repetir" ? "mostra" : "fala" });
      conta.textContent = "";
      desenhar();
    }
    const feitas = new Set(ctx.sala.ler().perguntas ?? []);
    const lista = h("div", { class: "perguntas-direcao" });
    function desenhar() {
      trocar(lista, PERGUNTAS.map((q) => h("div", { class: "pedido" },
        h("button", {
          type: "button", class: "botao-2", "aria-expanded": String(feitas.has(q.id)), "data-q": q.id,
          onClick: () => {
            perguntar(q);
            lista.querySelector(`[data-q="${q.id}"]`).focus({ preventScroll: true });
          },
        }, q.pedido),
        feitas.has(q.id) && h("div", {},
          h("p", {}, h("strong", {}, `${NOMES[q.para].split(",")[0]}: `), q.resposta),
          h("p", { class: "nota-direcao" }, q.efeito)))));
    }
    desenhar();
    bloco.append(
      h("h3", {}, "Faça perguntas às testemunhas"),
      h("p", {}, "Toque em Nair ou em Tomé no palco, ou escolha aqui o que perguntar."),
      lista,
      h("div", {}, moldado.proxima()));
    bloco.hidden = (ctx.sala.ler().fala ?? 0) < DEPOIMENTO.length - 1;

    p.append(
      h("h2", {}, "Cena 1: Depoimento"),
      h("p", {}, "Duas pessoas do teatro discordam sobre uma colher. Ouça as duas. Você dirige a cena, no seu ritmo."),
      moldado.guia([
        { t: "Toque na cena para ouvir o depoimento até a última fala.", ok: (x) => (x.fala ?? 0) >= DEPOIMENTO.length - 1 },
        { t: "Faça pelo menos duas perguntas às testemunhas.", ok: (x) => (x.perguntas ?? []).length > 1 },
      ]),
      h("dl", { class: "elenco" },
        h("div", {}, h("dt", {}, "Nair"), h("dd", {}, "cuida dos objetos de cena. Pegou as duas colheres com a mão.")),
        h("div", {}, h("dt", {}, "Tomé"), h("dd", {}, "cuida da luz. Trouxe um termômetro de contato.")),
        h("div", {}, h("dt", {}, "Você"), h("dd", {}, "dirige. Pergunta, manda medir e decide o que cada prova permite dizer."))),
      bloco,
      dobra("Roteiro completo da cena", false,
        h("div", { class: "roteiro" }, DEPOIMENTO.map((d) => h("p", { class: d.quem === "rubrica" ? "rubrica" : null },
          d.quem !== "rubrica" && h("strong", {}, `${NOMES[d.quem].split(",")[0]}. `), d.texto)))),
      glossario(PALAVRAS));
    ir(i);
  }

  // ---------- Cena 2: Ensaio da Prova ----------
  function ensaio(p) {
    encenar(mesa);
    dica.ensinar([["medir", "Leve o termômetro até uma colher", "arraste"], ["segurar", "Segure a colher para encostar a mão", "segure"]]);
    let ensaioId = "base";
    let lente = !!ctx.sala.ler().lente;
    let duracao = DURACOES.includes(ctx.sala.ler().duracao) ? ctx.sala.ler().duracao : 10;
    const bancada = new Bancada({ ...MODELO, iniciais: ENSAIOS.base.iniciais });
    let leituras = {};
    let toques = {};
    let emCena = null; // toque em andamento
    const relogio = new Relogio({ fim: 10 });
    relogio.taxa = 2.5; // o toque passa mais depressa na tela; os tempos do modelo não mudam

    const caderno = h("ol", { class: "registro" });
    const comentario = h("div", { class: "comentario", role: "status" });
    const bPular = h("button", { type: "button", class: "ligacao", onClick: () => { relogio.ir(relogio.fim); } }, "Ir ao fim do toque");
    const situacao = h("p", { class: "dica" });

    function pintar(t = null) {
      mesa.titulo.textContent = ensaioId === "base" ? "Caso da peça: as duas a 22 °C na mesma sala" : "Outro ensaio: madeira a 12 °C, metal a 22 °C";
      mesa.el.classList.toggle("outro", ensaioId !== "base");
      mesa.lenteEl.hidden = !lente;
      for (const [k, posto] of Object.entries(mesa.postos)) {
        const q = toques[k];
        const vivo = emCena?.objs.includes(k);
        const tt = vivo && t != null ? t : q?.duracao;
        posto.tocando(!!vivo);
        posto.progresso(vivo ? (t ?? 0) / emCena.duracao : null);
        const c = q?.visto ? contato(q.parametros, tt) : null;
        posto.mostrar({ leitura: leituras[k]?.leitura, antes: leituras[k]?.antes, lente, energia: c?.energia ?? null, pele: vivo ? c?.pele : null, duracao: tt });
      }
      if (lente) {
        const vistos = Object.fromEntries(Object.entries(toques).map(([k, q]) => [k, q?.visto && (!emCena || t == null || emCena.objs.includes(k)) ? q : null]));
        mesa.curvas(vistos, emCena ? t : null);
      }
      for (const b of [...acoes.querySelectorAll("button, input, select"), ...mesa.bandeja.querySelectorAll("button")]) if (b !== bPular) b.disabled = !!emCena;
      bPular.hidden = !emCena || !!emCena.mao;
      situacao.textContent = emCena ? `Toque: ${num(t ?? 0, 0)} de ${emCena.duracao} s` : `Tempo de ensaio: ${num(bancada.t / 60, 1)} min`;
    }

    function anotar(acao, texto) {
      trocar(comentario, h("p", { class: "nota-direcao" }, texto));
      const linha = { acao, texto, outro: ensaioId !== "base" };
      const todas = [...(ctx.sala.ler().registro ?? []), linha].slice(-20);
      ctx.sala.gravar({ registro: todas });
      listar();
    }
    function listar() {
      const todas = ctx.sala.ler().registro ?? [];
      trocar(caderno, todas.map((l) => h("li", {}, h("strong", {}, l.acao), l.outro && h("span", { class: "etiqueta" }, "outro ensaio"), h("span", {}, ` ${l.texto}`))));
      vazio.hidden = todas.length > 0;
    }
    const vazio = h("p", { class: "dica" }, "Nada registrado ainda.");

    function medir(k) {
      dica.cumprir("medir");
      const r = bancada.medir(k);
      leituras[k] = r;
      audio.ativar();
      audio.nota({ timbre: "sino", freq: 880, ganho: 0.35 });
      pintar();
      const base = ensaioId === "base";
      const grau = `${num(r.leitura, 1, 1)} °C`;
      let texto;
      if (!r.antes) {
        texto = `${grau}, mas a mão já passou por aqui e aqueceu a superfície. Esta leitura não diz a que temperatura a colher começou.`;
        if (base) registrar({ depois: { ...ev().depois, [k]: r.leitura } });
      } else {
        if (base) registrar({ antes: { ...ev().antes, [k]: r.leitura } });
        const outro = k === "metal" ? "madeira" : "metal";
        const l = leituras[outro];
        texto = l?.antes
          ? (l.leitura === r.leitura
            ? `${grau}, igual à outra, antes de qualquer toque. Agora dá para comparar a condição inicial. Isso ainda não explica a sensação.`
            : `${grau} aqui e ${num(l.leitura, 1, 1)} °C na outra. Neste ensaio, elas começaram diferentes.`)
          : `${grau}, antes de qualquer toque. Falta medir ${CURTO[outro]} para comparar.`;
      }
      anotar(`Medir ${CURTO[k]}.`, texto);
      conferirPalpite();
    }

    function guardarToque(objs, segundos) {
      for (const x of bancada.tocar(objs, segundos).resultados) {
        const limpo = Math.abs(x.parametros.tObj - bancada.iniciais[x.obj]) < 0.5;
        toques[x.obj] = { parametros: x.parametros, duracao: segundos, visto: lente, limpo, fim: x.fim };
      }
    }

    // ---- a mão de Nair fica na colher enquanto a pessoa segura ----
    const INTEIRO = 10; // s do modelo; segurar até o fim dá a mesma duração nas duas colheres
    const antesDaMao = {};
    function encostar(k) {
      if (emCena) return false;
      antesDaMao.toque = toques[k];
      toques[k] = { parametros: bancada.parametros(k), duracao: INTEIRO, visto: lente, limpo: true };
      emCena = { objs: [k], duracao: INTEIRO, mao: true };
      relogio.trecho(0, INTEIRO);
      relogio.ir(0);
      relogio.tocar();
      pintar(0);
      anim.ligar();
      return true;
    }
    function largar(cancelado) {
      if (!emCena?.mao) return; // já tinha chegado ao fim
      const k = emCena.objs[0];
      const passou = relogio.posicao;
      const segundos = Math.max(1, Math.round(passou));
      relogio.pausar();
      if (cancelado || passou < 1.2) { // um toque rápido, ou a página rolando
        emCena = null;
        toques[k] = antesDaMao.toque;
        pintar();
        if (!cancelado) trocar(comentario, h("p", { class: "nota-direcao" }, "Continue segurando a colher. A mão de Nair fica encostada enquanto você segura."));
        return;
      }
      emCena.duracao = segundos;
      concluirToque();
    }

    function tocar(objs) {
      guardarToque(objs, duracao);
      emCena = { objs, duracao };
      relogio.trecho(0, duracao);
      relogio.ir(0);
      relogio.tocar();
      pintar(0);
      if (window.innerWidth <= 900) mesa.el.scrollIntoView({ block: "start" }); // a bancada fica acima dos botões
      anunciar("Toque em andamento.");
      anim.ligar();
    }

    const anim = laco(() => {
      const q = relogio.avancar();
      if (!emCena) return false;
      pintar(q.posicao);
      if (!q.terminou && relogio.tocando) return true;
      concluirToque();
      return false;
    });

    function concluirToque() {
      const { objs, mao, duracao: durou } = emCena;
      emCena = null;
      if (mao) {
        guardarToque(objs, durou);
        dica.cumprir("segurar");
        audio.ativar();
        audio.nota({ timbre: "madeira", freq: 330, ganho: 0.3 });
      }
      pintar();
      const falas = objs.map((k) => `${CURTO[k]}, ${falaDoToque(MODELO.mao.temperatura - toques[k].fim.pele)}`).join("; ");
      const base = ensaioId === "base";
      if (base) registrar({ relato: true });
      const partes = [`Nair sente: ${falas}.`];
      if (!lente) partes.push("O relato ganha força ao se repetir, mas tocar não mede temperatura. Para observar a troca de energia, ligue a lente.");
      else {
        if (objs.some((k) => !toques[k].limpo)) partes.push("A colher ainda estava morna do toque anterior. Recomece o ensaio para uma comparação justa.");
        else {
          if (base) registrar({ energia: { ...ev().energia, ...Object.fromEntries(objs.map((k) => [k, durou])) } });
          const m = toques.metal;
          const w = toques.madeira;
          if (m?.visto && w?.visto) {
            if (m.duracao === w.duracao) {
              partes.push(`Em ${m.duracao} s, saíram da pele cerca de ${num(m.fim.energia, 0)} J para o metal e ${num(w.fim.energia, 0)} J para a madeira, neste modelo.`);
              partes.push(base
                ? "A pele perdeu energia mais depressa para o metal. Isso ajuda a explicar a diferença de sensação."
                : "A colher de pau estava a uma temperatura mais baixa, e mesmo assim o metal tirou energia mais depressa e pareceu mais frio. Aqui a sensação e o termômetro apontam para colheres diferentes.");
            } else partes.push(`Os toques duraram ${m.duracao} s e ${w.duracao} s. Para comparar, segure as duas pelo mesmo tempo, até o anel se fechar.`);
          } else partes.push(`${durou < INTEIRO && mao ? "Segure até o anel se fechar e observe" : "Observe"} também a outra colher, pela mesma duração, para comparar.`);
        }
      }
      anotar(`Tocar ${objs.map((k) => CURTO[k]).join(" e ")} por ${toques[objs[0]].duracao} s.`, partes.join(" "));
    }

    function reiniciar(id = ensaioId) {
      ensaioId = id;
      bancada.reiniciar(ENSAIOS[id].iniciais);
      leituras = {};
      toques = {};
      pintar();
    }

    // ---- palpite antes de medir ----
    const PALPITES = { metal: "A de metal vai marcar menos", igual: "As duas vão marcar o mesmo valor", madeira: "A de pau vai marcar menos" };
    const volta = h("p", { class: "nota-direcao", role: "status" });
    function conferirPalpite() {
      const g = ctx.sala.ler();
      const { metal, madeira } = ev().antes;
      volta.hidden = !g.palpite || metal == null || madeira == null;
      if (volta.hidden) return;
      blocoPalpite.querySelector(".retorno").replaceChildren(); // o palpite já foi conferido
      volta.textContent = g.palpite === "igual"
        ? "Seu palpite se confirmou: as duas marcaram 22 °C antes do toque. Falta explicar por que uma parece mais fria."
        : `Seu palpite era “${PALPITES[g.palpite].toLowerCase()}”. As duas marcaram 22 °C antes do toque. O que a mão sente, então, não é a temperatura da colher. O que será?`;
    }
    const blocoPalpite = pergunta({
      texto: "Antes de medir: o que o termômetro vai marcar nas duas colheres?", valor: ctx.sala.ler().palpite,
      opcoes: Object.entries(PALPITES).map(([v, t]) => ({ v, t })),
      aoEscolher: (v) => { ctx.sala.gravar({ palpite: v }); conferirPalpite(); },
      devolutiva: () => (ev().antes.metal != null && ev().antes.madeira != null ? null : { tom: "nota", texto: "Palpite guardado. Agora meça as duas, antes de qualquer toque." }),
    });
    conferirPalpite();

    trocar(mesa.lugarGrandeza, seletor("O que o gráfico mostra", [["energia", "Energia que saiu"], ["pele", "Temperatura da pele"]], mesa.grandeza, (v) => { mesa.grandeza = v; if (!emCena) pintar(); }));

    const acoes = h("div", { class: "painel acoes-ensaio" },
      h("div", { class: "grupo-acao" }, h("h3", {}, "Medir a temperatura"),
        h("div", { class: "fila" },
          h("button", { type: "button", class: "botao-2", onClick: () => medir("metal") }, "Medir o metal"),
          h("button", { type: "button", class: "botao-2", onClick: () => medir("madeira") }, "Medir a madeira"))),
      h("div", { class: "grupo-acao" }, h("h3", {}, "Pedir que Nair toque"),
        h("label", { class: "junto" }, "Duração ",
          h("select", { id: "duracao", onChange: (e) => { duracao = Number(e.target.value); ctx.sala.gravar({ duracao }); } }, DURACOES.map((d) => h("option", { value: d, selected: d === duracao }, `${d} s`)))),
        h("div", { class: "fila" },
          h("button", { type: "button", class: "botao-2", onClick: () => tocar(["metal"]) }, "Tocar o metal"),
          h("button", { type: "button", class: "botao-2", onClick: () => tocar(["madeira"]) }, "Tocar a madeira"),
          h("button", { type: "button", class: "botao-2", onClick: () => tocar(["metal", "madeira"]) }, "Tocar as duas"))),
      h("div", { class: "fila" },
        h("button", { type: "button", class: "botao-2", onClick: () => { bancada.esperar(600); leituras = {}; pintar(); anotar("Esperar 10 min.", "As colheres voltam aos poucos para perto da temperatura da sala. Meça de novo se quiser conferir."); } }, "Esperar 10 min")),
      bPular);
    mesa.objetos({
      lente, aoMedir: medir, aoEncostar: encostar, aoLargar: largar,
      aoLente: (v) => { lente = v; ctx.sala.gravar({ lente }); pintar(); },
      aoRecomecar: () => { reiniciar(); anotar("Recomeçar o ensaio.", "Colheres estabilizadas outra vez, sem nenhum toque."); },
    });

    p.append(
      h("h2", {}, "Cena 2: Ensaio da Prova"),
      h("p", {}, "Leve o termômetro até uma colher para medir. Segure uma colher para Nair encostar a mão. A ordem importa: as colheres começam estabilizadas, sem nenhum toque."),
      moldado.guia([
        { t: "Dê um palpite sobre as temperaturas.", ok: (x) => x.palpite != null },
        { t: "Leve o termômetro às duas colheres antes de qualquer toque. Se já tocou, recomece.", ok: () => autoriza(ev()).mesmaTemperatura },
        { t: "Ligue a lente de energia e segure cada colher até o anel se fechar.", ok: () => autoriza(ev()).transferencia },
      ]),
      blocoPalpite, volta,
      situacao, comentario,
      dobra("Fazer o ensaio por botões", false, acoes),
      dobra("Caderno da direção", window.innerWidth > 900, vazio, caderno),
      dobra("Outro ensaio: temperaturas iniciais diferentes", false,
        h("p", {}, ENSAIOS.outro.texto),
        seletor("Ensaio em cena", [["base", ENSAIOS.base.nome], ["outro", ENSAIOS.outro.nome]], "base", (id) => { if (!emCena) { reiniciar(id); trocar(comentario); } })),
      dobra("Como este modelo funciona", false,
        h("p", {}, "A mão começa a 33 °C e as colheres, a 22 °C. Tratamos a pele e a colher como dois corpos espessos que se encostam em 4 cm². O modelo considera condutividade, densidade, calor específico e a qualidade do contato. A condutividade sozinha não decide o resultado."),
        h("p", {}, "Os números são ilustrativos, não são medidas. Uma colher fina de verdade aquece depressa, e a diferença diminui. Umidade, pressão e circulação do sangue ficaram de fora. A sensação de Nair é um texto da peça, ligado a quanto a pele esfria no modelo. Pessoas sentem de formas diferentes."),
        h("p", {}, "O termômetro é de contato. Um termômetro infravermelho exigiria ajustar a emissividade, porque metal polido engana esse tipo de leitura.")),
      h("div", {}, moldado.proxima()),
      glossario(PALAVRAS));
    pintar();
    listar();
    limpar = () => { relogio.pausar(); anim.desligar(); emCena = null; mesa.el.classList.remove("medindo"); };
  }

  // ---------- Cena 3: Revisão do Veredito ----------
  function revisao(p) {
    encenar(cena);
    trocar(cena.acoes);
    dica.ensinar([]);
    cena.aoToque("As testemunhas esperam o seu veredito", null);
    const g = ctx.sala.ler();
    const falaInicial = { quem: "rubrica", texto: "As luzes se acendem sobre a mesa inteira. Nair e Tomé esperam a sua leitura do caso." };

    const responder = (id) => {
      const r = julgar(id, ev());
      const falas = RESPOSTAS[`${id}:${r.status}`];
      const mostrar = (n) => {
        cena.dizer({ quem: falas[n][0], texto: falas[n][1], gesto: n ? "fala" : "mostra" });
        dica.ensinar([["ouvir-outra", "Toque na cena para ouvir a outra pessoa", "toque"]]);
        if (n) dica.cumprir("ouvir-outra");
        cena.aoToque("Ouvir a outra pessoa", (quem) => mostrar(quem ? Math.max(0, falas.findIndex(([q]) => q === quem)) : 1 - n));
      };
      mostrar(0);
      return r;
    };

    const julgado = h("div", { role: "status", class: "julgado" });
    const pintarVeredito = (id) => {
      const r = responder(id);
      const nome = { sustentado: "Sustentado pelas evidências", suspenso: "Em suspenso", contrariado: "Contrariado pelas evidências", possivel: "Possível" }[r.status];
      trocar(julgado, h("p", {}, h("strong", {}, `${nome}. `), r.texto),
        r.status === "suspenso" && h("button", { type: "button", class: "ligacao", onClick: () => moldado.abrir("ensaio") }, "Voltar ao ensaio"));
    };

    p.append(
      h("h2", {}, "Cena 3: Revisão do Veredito"),
      h("p", {}, "Organize o que está na mesa antes de decidir. Nada aqui vale ponto, e você pode mudar de ideia."),
      moldado.guia([
        { t: "Dê um lugar a cada um dos seis cartões.", ok: (x) => CARTOES.every((c) => TIPOS[obj(x.triagem)[c.id]]) },
        { t: "Escolha um veredito e veja o que as testemunhas respondem.", ok: (x) => x.veredito != null },
        { t: "Diga o que contaria contra a sua explicação.", ok: (x) => x.contra != null },
        { t: "Leve a ideia para um quarto, de manhã cedo.", ok: (x) => x.fora != null },
      ]),
      h("h3", {}, "Que tipo de afirmação é esta?"),
      cartoes(),
      h("h3", {}, "A ordem das evidências"),
      ordem(),
      pergunta({
        texto: "Qual é o seu veredito?", valor: g.veredito,
        opcoes: VEREDITOS.map((v) => ({ v: v.id, t: v.texto })),
        aoEscolher: (v) => { ctx.sala.gravar({ veredito: v }); pintarVeredito(v); },
      }),
      julgado,
      passo(3, pergunta({
        texto: "Pense na explicação pela troca de energia. Qual resultado contaria contra ela?", valor: g.contra,
        opcoes: CONTRAPROVAS.map((c) => ({ v: c.id, t: c.texto })),
        aoEscolher: (v) => ctx.sala.gravar({ contra: v }),
        devolutiva: (v) => { const c = CONTRAPROVAS.find((x) => x.id === v); return c && { tom: c.conta ? "sim" : "quase", texto: c.porque }; },
      })),
      passo(4, escrita({ rotulo: "O que faria você mudar o seu veredito?", valor: g.mudaria, linhas: 2, aoMudar: (v) => ctx.sala.gravar({ mudaria: v }) })),
      passo(4, versoes()),
      passo(4, escrita({
        rotulo: "Que tipo de afirmação cada evidência autoriza?", dica: "Pense no relato, no termômetro e na lente de energia. Em que condições cada um poderia ser contestado?",
        valor: g.filosofia, aoMudar: (v) => ctx.sala.gravar({ filosofia: v }),
      })),
      passo(4, levarParaFora(ctx, {
        texto: "De manhã, descalço, você pisa no tapete e depois no piso de cerâmica do mesmo quarto. O piso parece muito mais frio. Qual explicação combina com o que o ensaio mostrou?",
        opcoes: [
          { v: "troca", t: "Os dois devem estar a temperaturas parecidas. O pé perde energia mais depressa para a cerâmica" },
          { v: "menos", t: "A cerâmica passou a noite a uma temperatura mais baixa que a do quarto" },
          { v: "aquece", t: "O tapete produz calor e por isso fica mais quente" },
        ],
        devolutiva: (v) => ({
          troca: { tom: "sim", texto: "É o caso das colheres com outro elenco. Se os dois passaram a noite no mesmo quarto, sem sol nem aquecimento, ficam com temperaturas parecidas. Para ter certeza, falta o termômetro." },
          menos: { tom: "quase", texto: "É a hipótese da geladeira de Nair. Dois objetos que passam a noite no mesmo quarto tendem à mesma temperatura. A sensação muda porque o pé perde energia mais depressa para a cerâmica." },
          aquece: { tom: "quase", texto: "O tapete não produz energia. Ele retira energia do pé mais devagar, e por isso parece mais quente." },
        })[v],
      })),
      passo(4, encerramento({
        nome: "teatro", ctx,
        conclusao: h("div", {},
          h("p", {}, "Parecer mais fria não prova temperatura mais baixa. No caso da peça, as duas colheres marcaram 22 °C antes do toque. No modelo, a pele perdeu energia mais depressa para o metal, e isso acompanha a sensação de Nair."),
          h("p", {}, "O relato autoriza falar da sensação. O termômetro autoriza falar da temperatura onde encostou. A explicação depende do modelo e das condições do contato. Os sentidos informaram algo real. A pergunta é o que eles informam.")),
      })),
      glossario(PALAVRAS));
    if (g.veredito) pintarVeredito(g.veredito); else cena.dizer(falaInicial);
  }

  function cartoes() {
    const raizC = h("div", { class: "triagem" });
    let escolhido = null;
    const onde = () => obj(ctx.sala.ler().triagem);
    const por = (id, tipo) => {
      if (!id) return;
      ctx.sala.gravar({ triagem: { ...onde(), [id]: tipo } });
      escolhido = null;
      desenhar();
      const c = CARTOES.find((x) => x.id === id);
      anunciar(tipo === c.certo ? `${TIPOS[tipo].nome}. ${c.porque}` : `Você pôs em ${TIPOS[tipo].nome}. ${c.porque}`);
      (raizC.querySelector(".bandeja .cartao") ?? raizC.querySelector(`[data-c="${id}"]`))?.focus({ preventScroll: true });
    };
    /** O cartão vem junto com o dedo; a zona debaixo dele acende. */
    function soltavel(el, id) {
      let alvo = null;
      const acender = (z) => { if (z === alvo) return; alvo?.classList.remove("alvo"); alvo = z; alvo?.classList.add("alvo"); };
      arrastar(el, {
        espera: 160,
        aoPegar: () => { el.classList.add("na-mao"); raizC.classList.add("arrastando"); },
        aoMover: ({ x, y, dx, dy }) => {
          el.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-4, Math.min(4, dx / 40))}deg)`;
          acender(document.elementFromPoint(x, y)?.closest(".zona") ?? null);
        },
        aoSoltar: (_, cancelado) => {
          const tipo = !cancelado && alvo?.dataset.tipo;
          acender(null);
          raizC.classList.remove("arrastando");
          if (tipo) por(id, tipo); else { el.classList.remove("na-mao"); el.style.transform = ""; }
        },
      });
      return el;
    }
    const cartao = (c, tipo) => soltavel(h("button", {
      type: "button", class: "cartao", "data-c": c.id, "aria-pressed": String(escolhido === c.id),
      onClick: () => { escolhido = escolhido === c.id ? null : c.id; desenhar(); raizC.querySelector(`[data-c="${c.id}"]`).focus({ preventScroll: true }); },
    }, c.texto, tipo && h("span", { class: `porque ${tipo === c.certo ? "combina" : ""}` }, tipo === c.certo ? "" : `Eu leria como ${TIPOS[c.certo].nome.toLowerCase()}. `, c.porque)), c.id);

    function desenhar() {
      const pos = onde();
      const soltos = CARTOES.filter((c) => !TIPOS[pos[c.id]]);
      const sel = CARTOES.find((c) => c.id === escolhido);
      trocar(raizC,
        h("p", { class: "dica" }, sel ? `Escolhido: ${sel.texto} Agora indique o lugar dele.` : soltos.length ? "Arraste cada cartão até o lugar dele. Ou toque no cartão e depois no lugar." : "Todos os cartões têm lugar. Arraste um deles para mudar de ideia."),
        soltos.length > 0 && h("div", { class: "bandeja" }, soltos.map((c) => cartao(c))),
        h("div", { class: "zonas" }, Object.entries(TIPOS).map(([id, t]) =>
          h("section", {
            class: "zona", "aria-label": t.nome, "data-tipo": id,
          },
            h("button", { type: "button", class: "zona-nome", disabled: !escolhido, "data-zona": id, "aria-label": `Pôr em ${t.nome}`, onClick: () => por(escolhido, id) }, h("strong", {}, t.nome), h("span", {}, t.dica)),
            CARTOES.filter((c) => pos[c.id] === id).map((c) => cartao(c, id))))));
    }
    desenhar();
    return raizC;
  }

  function ordem() {
    const raizO = h("div", {});
    const AFIRMA = {
      sensacao: "Nair sentiu a de metal mais fria.",
      mesmaTemperatura: "As duas começaram à mesma temperatura.",
      transferencia: "No toque, a pele perdeu energia mais depressa para o metal.",
      explicacao: "A diferença de sensação não exige temperaturas iniciais diferentes.",
    };
    function desenhar(foco) {
      const todas = pecas(ev());
      const ids = (ctx.sala.ler().ordem ?? []).filter((id) => todas.some((q) => q.id === id));
      const fila = ids.map((id) => todas.find((q) => q.id === id));
      if (!fila.length) {
        trocar(raizO, h("p", {}, "A mesa está vazia. Ouça as testemunhas e ensaie a prova para recolher evidências."));
        return;
      }
      const mover = (i, para) => {
        if (para < 0 || para >= ids.length || para === i) return;
        const n = [...ids];
        n.splice(para, 0, ...n.splice(i, 1));
        ctx.sala.gravar({ ordem: n });
        desenhar(ids[i]);
        anunciar(`${fila[i].texto}: agora em ${para + 1}º lugar.`);
      };
      /** Puxar a linha: as outras abrem espaço e ela cai onde o dedo soltar. */
      const puxavel = (li, i) => {
        let para = i;
        let linhas = [];
        arrastar(li, {
          espera: 160,
          aoPegar: () => { linhas = [...li.parentElement.children].map((x) => ({ x, b: x.getBoundingClientRect() })); li.classList.add("na-mao"); },
          aoMover: ({ dy }) => {
            li.style.transform = `translateY(${dy}px)`;
            const meio = linhas[i].b.top + linhas[i].b.height / 2 + dy;
            para = linhas.filter(({ b }, k) => k !== i && b.top + b.height / 2 < meio).length;
            linhas.forEach(({ x }, k) => { if (k !== i) x.style.transform = k > i && k <= para ? `translateY(${-linhas[i].b.height}px)` : k < i && k >= para ? `translateY(${linhas[i].b.height}px)` : ""; });
          },
          aoSoltar: (_, cancelado) => { if (cancelado || para === i) desenhar(); else mover(i, para); },
        });
        return li;
      };
      let ac = {};
      let antes = autoriza({});
      trocar(raizO,
        h("p", { class: "dica" }, "Esta é a ordem em que a direção apresenta o caso. Puxe uma linha para cima ou para baixo e veja em que momento cada afirmação passa a ter apoio."),
        h("ol", { class: "processo" }, fila.map((q, i) => {
          ac = { ...ac, ...q.prova };
          const agora = autoriza(ac);
          const novas = Object.keys(AFIRMA).filter((k) => agora[k] && !antes[k]);
          antes = agora;
          return puxavel(h("li", { class: "linha-evidencia" },
            h("button", {
              type: "button", class: "puxador", "data-m": q.id, "aria-label": `Mover: ${q.texto}. ${i + 1}º de ${fila.length}. Use as setas para cima e para baixo`,
              onKeydown: (e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); mover(i, i + d); } },
            }),
            h("div", {}, h("strong", { class: "peca" }, q.texto),
              h("p", { class: "autoriza" }, novas.length ? ["Já dá para afirmar: ", novas.map((k) => AFIRMA[k]).join(" ")] : q.vazio))), i);
        })),
        !antes.explicacao && h("button", { type: "button", class: "ligacao", onClick: () => moldado.abrir("ensaio") }, "Recolher mais evidências"));
      if (foco) raizO.querySelector(`[data-m="${foco}"]`)?.focus({ preventScroll: true });
    }
    desenhar();
    return raizO;
  }

  function versoes() {
    const lista = h("ol", { class: "versoes" });
    const desenhar = () => trocar(lista, (ctx.sala.ler().versoes ?? []).map((v) => h("li", {}, v)));
    const campo = escrita({
      rotulo: "Escreva o veredito com as suas palavras", valor: ctx.sala.ler().rascunho, linhas: 4,
      aoMudar: (v) => ctx.sala.gravar({ rascunho: v }),
    });
    const guardar = h("button", {
      type: "button", class: "botao-2",
      onClick: () => {
        const t = campo.querySelector("textarea").value.trim();
        const vs = ctx.sala.ler().versoes ?? [];
        if (!t) { campo.querySelector("textarea").focus(); return; }
        if (vs.at(-1) !== t) ctx.sala.gravar({ versoes: [...vs, t].slice(-5) });
        desenhar();
        anunciar("Versão guardada. Você pode reescrever quando quiser.");
      },
    }, "Guardar esta versão");
    desenhar();
    return h("div", { class: "painel" }, campo,
      criterios(["separa o que Nair sentiu do que o termômetro marcou;", "diz em que evidência se apoia;", "diz em que condições vale."]),
      h("div", {}, guardar), lista);
  }

  // ---------- montagem ----------
  const moldado = moldura(raiz, ctx, {
    nome: "teatro", titulo: "As Testemunhas do Frio",
    pergunta: "A colher de metal parece mais fria. Isso prova que ela está a uma temperatura mais baixa?",
    palco,
    atalhos: { tocar: () => { if (cena.el.isConnected) cena.botao.click(); } },
    partes: [
      { id: "depoimento", nome: "Depoimento", montar: depoimento },
      { id: "ensaio", nome: "Ensaio da prova", montar: ensaio },
      { id: "revisao", nome: "Revisão", montar: revisao },
    ],
    aoTrocar: () => { limpar(); limpar = () => {}; },
  });
  moldado.iniciar();
  ctx.aoAjustar((o) => { if (o === "movimento") emPalco?.luz.palco?.acertar(); });
  return () => { limpar(); emPalco?.sair(); moldado.destruir(); };
}

/** Peças que de fato foram recolhidas, com o que cada uma prova (para a leitura em ordem). */
export function pecas(ev) {
  const antes = ev.antes ?? {};
  const depois = ev.depois ?? {};
  const energia = ev.energia ?? {};
  const l = [];
  if (ev.relato) l.push({ id: "relato", texto: ev.repetir ? "Relato de Nair, repetido duas vezes" : "Relato de Nair", prova: { relato: true }, vazio: "" });
  if (ev.viu) l.push({ id: "viu", texto: "Nair não viu ninguém pôr a colher na geladeira", prova: {}, vazio: "A geladeira segue sendo uma inferência sem observação." });
  if (ev.alcance) l.push({ id: "alcance", texto: "Tomé reconhece o alcance do termômetro", prova: {}, vazio: "Marca um limite: a medida não julga a sensação." });
  if (antes.metal != null || antes.madeira != null) {
    const duas = antes.metal != null && antes.madeira != null;
    l.push({
      id: "antes", prova: { antes },
      texto: duas ? `Antes do toque: metal ${num(antes.metal, 1, 1)} °C, madeira ${num(antes.madeira, 1, 1)} °C` : `Antes do toque: só ${antes.metal != null ? "o metal" : "a madeira"}, ${num(antes.metal ?? antes.madeira, 1, 1)} °C`,
      vazio: duas ? "As leituras não coincidem." : "Uma leitura só não permite comparar.",
    });
  }
  if (depois.metal != null || depois.madeira != null)
    l.push({
      id: "depois", prova: {},
      texto: `Depois do toque: ${[depois.metal != null && `metal ${num(depois.metal, 1, 1)} °C`, depois.madeira != null && `madeira ${num(depois.madeira, 1, 1)} °C`].filter(Boolean).join(", ")}`,
      vazio: "A mão já tinha aquecido a superfície. Não informa a condição inicial.",
    });
  if (energia.metal != null || energia.madeira != null) {
    const justa = energia.metal != null && energia.metal === energia.madeira;
    l.push({
      id: "energia", prova: { energia },
      texto: justa ? `Troca de energia observada nas duas, ${energia.metal} s de toque` : "Troca de energia, observação incompleta",
      vazio: "Falta observar as duas colheres com a mesma duração.",
    });
  }
  return l;
}
