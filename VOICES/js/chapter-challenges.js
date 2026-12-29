/* Registered module: chapter-challenges */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("chapter-challenges", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  /* The investigation gets its own challenges back. They were written for the chapters but
     every terminal had been redirected to a generic arcade game. */
  (function chapterChallenges() {
    "use strict";
    const V = window.V, M = V.Minigames, T = V.Tutorials, U = V.WorkshopUI, P = V.Playground, esc = V.escape, R = V.ChallengeRules;
    const authored = {
      timeline: ["Timeline Repair", "Arrume a linha do tempo", "museum"],
      evidence: ["Evidence Hunter", "Devolva a autoria a quem fez", "restoration"],
      bias: ["Spot the Bias", "O que o contexto permite concluir?", "press"],
      city: ["City Builder", "Planeje o bairro com 8 unidades", "bridges"],
      wires: ["Sound Check", "Ligue cada instrumento ao canal certo", "radio"]
    };
    const on = (id, fn) => {
      const b = V.$("#" + id);
      if (b) b.onclick = fn;
    };
    const order = (r, list, salt) => R.shuffle(list, R.seeded(r.id + ":" + r.type + ":" + salt));

    const launch = M.launch.bind(M);
    M.launch = function(type, done, opts = {}) {
      if (!authored[type]) return launch(type, done, opts);
      this.done = done;
      this.opts = { ...opts, assist: true };
      return this.beginClassic(type);
    };
    M.wires = function(done) {
      this.done = done;
      this.opts = { chapter: 1, wire: true };
      return this.beginClassic("wires");
    };
    M.classicFrame = function(type, lead, body, actions = "") {
      const r = this.classicRun(type), practice = T.active === "classic:" + type;
      U.render("classic:" + type, () => {
        V.UI.modal(authored[type]?.[0] || type, practice ? "Treino · sua partida está guardada" : authored[type]?.[1] || "", `<p class="cc-lead">${esc(lead)}</p>${body}<p id="classic-feedback" class="cc-feedback" role="status" aria-live="polite">${esc(r.feedback || "")}</p>`, '<button id="classic-pause" class="secondary">Guardar e sair</button><button id="classic-hint" class="secondary">Dica</button>' + actions, true);
        V.$(".modal").classList.add("cf-modal", "cc-modal");
        on("classic-pause", () => {
          V.Save.save();
          V.UI.close();
        });
        U.bind("classic:" + type);
      });
    };
    const mark = (text, wrong) => {
      M.classicMessage(text, wrong);
    };

    // ---- Capítulo 2: compact cards that can be dragged or moved with the arrows --------
    M.timeline = function() {
      const r = this.classicRun("timeline"), all = V.content.timeline, events = r.order.map((id) => all.find((e) => e.id === id)).filter(Boolean), open = events.find((e) => e.id === r.selected), source = open && V.content.sources.find((s) => s.id === open.source), seen = (e) => r.inspected.includes(e.id);
      this.classicFrame("timeline", "Abra os documentos para descobrir as datas e deixe o mais antigo em cima.", `<div class="cc-split"><ol class="cc-order">${events.map((e, i) => `<li data-key="chron-${e.id}" data-chron="${i}" class="${e.id === r.selected ? "selected" : ""}"><b>${i + 1}</b><button data-classic-document="${e.id}"><strong>${esc(e.label)}</strong><small>${seen(e) ? esc(e.date) : "abrir documento"}</small></button><span><button data-classic-move="${i}:-1" aria-label="Mover ${esc(e.label)} para cima" ${i === 0 ? "disabled" : ""}>↑</button><button data-classic-move="${i}:1" aria-label="Mover ${esc(e.label)} para baixo" ${i === events.length - 1 ? "disabled" : ""}>↓</button></span></li>`).join("")}</ol><aside class="cc-paper">${open ? `<small>DOCUMENTO</small><strong class="cc-date">${esc(open.date)}</strong><h3>${esc(open.label)}</h3><p>${esc(open.pt)}</p>${source ? `<a href="${esc(source.url || "#")}" target="_blank" rel="noopener noreferrer">${esc(source.name)} ↗</a>` : ""}` : "<p>Toque numa ficha para ler o documento dela.</p>"}</aside></div>`, '<button id="timeline-check" class="primary">Conferir</button>');
      const move = (from, to) => {
        if (from === to || to < 0 || to >= r.order.length) return;
        const [item] = r.order.splice(from, 1);
        r.order.splice(to, 0, item);
        r.moves++;
        r.feedback = "";
        V.Audio.sfx("menu");
        V.Save.save();
        this.timeline();
        T.event("reorder");
      };
      V.$$("[data-classic-document]").forEach((b) => b.onclick = () => {
        r.selected = b.dataset.classicDocument;
        if (!r.inspected.includes(r.selected)) r.inspected.push(r.selected);
        V.Save.save();
        this.timeline();
        T.event("document");
      });
      V.$$("[data-classic-move]").forEach((b) => b.onclick = () => {
        const [i, delta] = b.dataset.classicMove.split(":").map(Number);
        move(i, i + delta);
      });
      V.$$("[data-chron]").forEach((el) => {
        el.draggable = true;
        el.ondragstart = (e) => e.dataTransfer.setData("text/plain", el.dataset.chron);
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => {
          e.preventDefault();
          const from = Number.parseInt(e.dataTransfer.getData("text/plain"), 10);
          if (Number.isInteger(from)) move(from, +el.dataset.chron);
        };
      });
      on("classic-hint", () => U.hint("classic-time", ["Abra todos os documentos: a data passa a aparecer na ficha.", "Compare duas fichas vizinhas. Se a de cima for mais nova, troque.", () => {
        const i = events.findIndex((e, k) => k && events[k - 1].year > e.year);
        return i > 0 ? "“" + events[i].label + "” é mais antigo que a ficha acima." : "A ordem já está certa. Pode conferir.";
      }], "#classic-feedback"));
      on("timeline-check", () => {
        const wrong = events.filter((e, i) => i && events[i - 1].year > e.year).length;
        if (wrong) return mark(wrong === 1 ? "Quase: há uma troca a fazer." : "Há " + wrong + " trocas a fazer. Compare as datas vizinhas.", true);
        this.finish("As galerias têm uma história!", "Os registros voltaram à ordem, cada um com seu lugar e sua fonte. As sociedades africanas têm trajetórias próprias, e a abolição legal não acabou com as desigualdades.");
      });
    };

    // ---- Capítulo 3: one dossier at a time ----------------------------------------------
    M.evidence = function() {
      const r = this.classicRun("evidence"), items = order(r, V.content.evidence, "dossiers"), names = order(r, items.map((e) => e.name), "names"), i = V.clamp(Number(r.tab) || 0, 0, items.length - 1), e = items[i], opened = (item) => item.documents.filter((x, j) => r.inspected.includes(item.id + ":" + j)).length;
      this.classicFrame("evidence", "Leia os documentos do dossiê e diga de quem é este trabalho.", `<div class="cc-tabs" role="tablist">${items.map((x, k) => `<button role="tab" data-dossier="${k}" aria-selected="${k === i}">Dossiê ${k + 1}${r.selected[x.id] ? " ✓" : ""}</button>`).join("")}</div><section class="cc-dossier"><h3>${esc(e.characteristic)}</h3><div class="cc-documents">${e.documents.map((doc, j) => {
        const id = e.id + ":" + j, read = r.inspected.includes(id);
        return `<button data-evidence-document="${id}" class="${read ? "read" : ""}">${read ? esc(doc) : "<b>Documento " + (j + 1) + "</b>Toque para ler"}</button>`;
      }).join("")}</div><p class="cc-question">De quem é este trabalho?</p><div class="cc-names">${names.map((name) => `<button data-classic-author="${e.id}" data-name="${esc(name)}" aria-pressed="${r.selected[e.id] === name}">${esc(name)}</button>`).join("")}</div></section>`, '<button id="evidence-check" class="primary">Conferir</button>');
      V.$$("[data-dossier]").forEach((b) => b.onclick = () => {
        r.tab = +b.dataset.dossier;
        r.feedback = "";
        this.evidence();
      });
      V.$$("[data-evidence-document]").forEach((b) => b.onclick = () => {
        if (!r.inspected.includes(b.dataset.evidenceDocument)) r.inspected.push(b.dataset.evidenceDocument);
        V.Audio.sfx("menu");
        V.Save.save();
        this.evidence();
        T.event("document");
      });
      V.$$("[data-classic-author]").forEach((b) => b.onclick = () => {
        if (!opened(e)) return mark("Leia ao menos um documento deste dossiê antes de decidir.");
        r.selected[e.id] = b.dataset.name;
        r.moves++;
        r.feedback = "";
        if (!T.active) {
          const next = items.findIndex((x) => !r.selected[x.id]);
          if (next >= 0) r.tab = next;
        }
        V.Audio.sfx("menu");
        V.Save.save();
        this.evidence();
        T.event("attribution");
      });
      on("classic-hint", () => U.hint("classic-evidence:" + e.id, ["Procure nos documentos a profissão e a obra citada.", "Datas e lugares ajudam: em que país e em que época isso aconteceu?", () => "Este dossiê fala de " + e.name + "."], "#classic-feedback"));
      on("evidence-check", () => {
        if (items.some((x) => !r.selected[x.id])) return mark("Ainda falta escolher uma pessoa em algum dossiê.");
        const bad = items.filter((x) => r.selected[x.id] !== x.name);
        if (bad.length) {
          r.tab = items.indexOf(bad[0]);
          mark(bad.length === items.length ? "Nenhum dossiê bate com os documentos ainda. Releia este." : "Há " + bad.length + " dossiês trocados. Comece por este.", true);
          return this.evidence();
        }
        this.finish("Autoria recuperada!", "Os documentos sustentam as contribuições de Katherine Johnson, Carolina Maria de Jesus e André Rebouças. Atribuir autoria exige contexto e prova.");
      });
    };

    // ---- Capítulo 4: the message, the context, and only then the conclusion ----------------
    M.bias = function() {
      const r = this.classicRun("bias"), cases = V.content.biasCases, c = cases[r.stage];
      if (!c) return this.biasResponse();
      const solved = r.answers[r.stage] !== void 0, options = order(r, c.missing.map((text, i) => ({ text, i })), r.stage);
      this.classicFrame("bias", "Ouça os envolvidos antes de concluir. Os casos são fictícios.", `<div class="cc-split cc-feed"><article class="cc-post"><header><i></i><span>Rede New Harmony<small>mensagem ${r.stage + 1} de ${cases.length}</small></span></header><h3>${esc(c.headline)}</h3>${r.context ? `<p class="cc-context">${esc(c.context)}</p>` : '<button id="open-context" class="primary">Ouvir os envolvidos</button>'}</article><section>${r.context ? `<p class="cc-question">O que dá para concluir?</p>${options.map(({ text, i }) => `<button data-bias-answer="${i}" class="cc-answer ${solved && i === c.correct ? "right" : (r.tried || []).includes(r.stage + ":" + i) ? "wrong" : ""}" ${solved || (r.tried || []).includes(r.stage + ":" + i) ? "disabled" : ""}>${esc(text)}</button>`).join("")}${solved ? `<p class="cc-context">${esc(c.explanation)}</p>` : ""}` : '<p class="cc-empty">Uma manchete não é o registro completo.</p>'}</section></div>`, solved ? `<button id="bias-next" class="primary">${r.stage === cases.length - 1 ? "Montar a resposta" : "Próxima mensagem"}</button>` : "");
      on("open-context", () => {
        r.context = true;
        V.Save.save();
        this.bias();
        T.event("context");
      });
      V.$$("[data-bias-answer]").forEach((b) => b.onclick = () => {
        const i = +b.dataset.biasAnswer;
        r.moves++;
        if (i !== c.correct) {
          (r.tried ||= []).push(r.stage + ":" + i);
          mark("Isso vai além do que o contexto mostra. Releia o relato.", true);
          return this.bias();
        }
        r.answers[r.stage] = c.correct;
        r.feedback = "";
        V.Audio.sfx("correct");
        V.Save.save();
        this.bias();
        T.event("conclusion");
      });
      on("bias-next", () => {
        r.stage++;
        r.context = false;
        r.feedback = "";
        V.Save.save();
        this.bias();
      });
      on("classic-hint", () => U.hint("bias:" + r.stage, ["Separe o que a manchete diz do que o relato confirma.", "Desconfie da frase que fala por um grupo inteiro a partir de um caso só.", () => r.context ? "A conclusão sustentada começa com: “" + c.missing[c.correct].split(" ").slice(0, 4).join(" ") + "…”" : "Primeiro ouça os envolvidos."], "#classic-feedback"));
    };
    M.biasResponse = function() {
      this.classicFrame("bias", "O que a equipe publica junto com a correção? As duas ações ajudam; escolha por onde começar.", '<div class="cc-two"><button id="response-care" class="cc-answer"><strong>Acolher</strong>Apoiar a pessoa atingida, guardar o registro e buscar ajuda na escola.</button><button id="response-source" class="cc-answer"><strong>Corrigir</strong>Publicar as fontes e a correção, sem expor a pessoa atingida.</button></div>');
      V.$("#classic-hint").hidden = true;
      on("response-care", () => {
        if (!T.active) V.state.flags.networkCare = true;
        this.finish("A rede ganhou contexto!", "A equipe acolheu a pessoa, guardou o registro e buscou apoio. Ninguém precisa enfrentar discriminação sozinho.");
      });
      on("response-source", () => {
        if (!T.active) V.state.flags.networkSources = true;
        this.finish("A rede ganhou contexto!", "A equipe publicou as fontes e protegeu a privacidade. O canal de correções explica o que mudou e por quê.");
      });
    };

    // ---- Capítulo 5: the budget and the three priorities are always visible ------------------
    const projects = [["ramp", "Rotas acessíveis", 2, "access", "Rampas, sinalização legível e caminho contínuo."], ["bus", "Ônibus até o centro", 3, "access", "Liga o bairro mais distante ao centro."], ["signs", "Avisos em vários formatos", 1, "access", "Texto simples, contraste alto e áudio."], ["assembly", "Conselho de moradores", 1, "participation", "Reuniões em horários alternados, com registro."], ["archive", "Arquivo de histórias vivas", 2, "representation", "Moradores negros e indígenas contam as próprias trajetórias."], ["workshop", "Oficina e estúdio aberto", 2, "representation", "Jovens criam música, texto e documentário."]].map(([id, name, cost, cat, desc]) => ({ id, name, cost, cat, desc }));
    const needs = { access: "Acesso", participation: "Participação", representation: "Representação" };
    M.city = function() {
      const r = this.classicRun("city"), chosen = projects.filter((p) => r.selected.includes(p.id)), spent = chosen.reduce((n, p) => n + p.cost, 0), covered = new Set(chosen.map((p) => p.cat));
      if (r.phase === "review") {
        this.classicFrame("city", "O plano está pronto. Quando os moradores vão avaliar o que mudou?", `<ul class="cc-plan">${chosen.map((p) => `<li><strong>${p.name}</strong>${p.desc}</li>`).join("")}</ul><div class="cc-two"><button data-followup="monthly" class="cc-answer" aria-pressed="${r.followup === "monthly"}"><strong>Em um mês</strong>Reunião com relatos de quem usa.</button><button data-followup="quarterly" class="cc-answer" aria-pressed="${r.followup === "quarterly"}"><strong>Em três meses</strong>Acompanhar o uso por um trimestre.</button></div>`, '<button id="city-revise" class="secondary">Rever projetos</button><button id="city-confirm" class="primary">Construir</button>');
        V.$("#classic-hint").hidden = true;
        V.$$("[data-followup]").forEach((b) => b.onclick = () => {
          r.followup = b.dataset.followup;
          V.Save.save();
          this.city();
        });
        on("city-revise", () => {
          r.phase = "plan";
          this.city();
        });
        on("city-confirm", () => {
          if (!T.active) {
            V.state.projects = r.selected.slice();
            V.state.flags.cityFollowup = r.followup;
            V.World.maps["chapter-5"].cache = null;
          }
          this.finish("O bairro ganhou novos espaços!", "Seu plano aparece no bairro, com avaliação marcada. O orçamento não resolve tudo: acesso e participação pedem trabalho contínuo.");
        });
        return;
      }
      this.classicFrame("city", "Escolha pelo menos três projetos e atenda às três prioridades dos moradores.", `<div class="cc-budget"><span class="cc-coins" role="img" aria-label="${8 - spent} de 8 unidades livres">${Array.from({ length: 8 }, (_, i) => `<i class="${i < 8 - spent ? "on" : ""}"></i>`).join("")}</span><strong>${8 - spent} livres</strong><span class="cc-needs">${Object.entries(needs).map(([id, name]) => `<b class="${covered.has(id) ? "on" : ""}">${covered.has(id) ? "✓ " : ""}${name}</b>`).join("")}</span></div><div class="cc-projects">${projects.map((p) => `<button data-classic-project="${p.id}" aria-pressed="${r.selected.includes(p.id)}" class="${spent + p.cost > 8 && !r.selected.includes(p.id) ? "over" : ""}"><strong>${p.name}</strong><span>${p.desc}</span><small>${needs[p.cat]} · ${p.cost} ${p.cost > 1 ? "unidades" : "unidade"}</small></button>`).join("")}</div>`, '<button id="city-build" class="primary">Ver o plano</button>');
      V.$$("[data-classic-project]").forEach((b) => b.onclick = () => {
        const p = projects.find((x) => x.id === b.dataset.classicProject);
        if (r.selected.includes(p.id)) r.selected = r.selected.filter((x) => x !== p.id);
        else if (spent + p.cost <= 8) r.selected.push(p.id);
        else return mark("Faltam unidades para este projeto. Tire outro para abrir espaço.");
        r.moves++;
        r.feedback = "";
        V.Audio.sfx("menu");
        V.Save.save();
        this.city();
        T.event("project");
      });
      on("classic-hint", () => U.hint("classic-city", ["Olhe as três prioridades no alto: qual ainda não tem ✓?", "Só um projeto garante participação nas decisões.", "Rotas acessíveis, Conselho de moradores e Arquivo de histórias vivas cabem no orçamento e atendem a tudo."], "#classic-feedback"));
      on("city-build", () => {
        const missing = Object.keys(needs).filter((id) => !covered.has(id));
        if (missing.length) return mark("Falta atender: " + missing.map((id) => needs[id].toLowerCase()).join(" e ") + ".", true);
        if (r.selected.length < 3) return mark("Escolha pelo menos três projetos.", true);
        r.phase = "review";
        r.feedback = "";
        V.Save.save();
        this.city();
        T.event("simulation");
      });
    };

    // ---- Capítulo 1: a wiring puzzle solved by reading the clues in English --------------------
    const gear = { microphone: ["microfone", "M"], drum: ["tambor", "D"], guitar: ["violão", "G"], keyboard: ["teclado", "K"] };
    const boards = [
      { solution: ["microphone", "drum", "guitar", "keyboard"], clues: ["The drum goes into channel 2.", "The keyboard uses the last channel.", "The microphone comes before the drum."] },
      { solution: ["guitar", "microphone", "keyboard", "drum"], clues: ["The guitar uses the first channel.", "The microphone is next to the guitar.", "The drum comes after the keyboard."] },
      { solution: ["keyboard", "drum", "microphone", "guitar"], clues: ["The microphone goes into channel 3.", "The keyboard is not next to the microphone.", "The guitar comes after the drum."] },
      { solution: ["drum", "keyboard", "guitar", "microphone"], clues: ["The microphone uses the last channel.", "The guitar is between the keyboard and the microphone.", "The drum uses the first channel."] }
    ];
    const cables = ["#f3c969", "#c3a9e0", "#7fd1b9", "#ee9079"];
    M.wireBoard = (r) => boards[r.id.startsWith("practice") ? 0 : R.shuffle([0, 1, 2, 3], R.seeded("wires" + r.id))[0]];
    M.wireCards = function() {
      const r = this.classicRun("wires"), puzzle = this.wireBoard(r), names = Object.keys(gear);
      r.links ||= {};
      const y = (i) => 22 + i * 54, held = r.held, clean = r.checked && names.every((n) => r.links[n]);
      this.classicFrame("wires", "Leia as pistas, toque num instrumento e depois no canal dele.", `<div class="cc-split cc-wires"><ol class="cc-clues" lang="en">${puzzle.clues.map((c) => `<li>${esc(c)}</li>`).join("")}</ol><div class="cc-panel"><div>${names.map((n, i) => `<button data-wire-source="${n}" aria-pressed="${held === n}" style="--cable:${cables[i]}"><strong lang="en">${n}</strong><small>${gear[n][0]}</small></button>`).join("")}</div><svg viewBox="0 0 200 206" preserveAspectRatio="none" aria-hidden="true">${names.map((n, i) => r.links[n] ? `<path d="M0 ${y(i)}C90 ${y(i) + 26},110 ${y(r.links[n] - 1) + 26},200 ${y(r.links[n] - 1)}" stroke="${cables[i]}"/>` : "").join("")}</svg><div>${[1, 2, 3, 4].map((n) => {
        const used = names.findIndex((x) => r.links[x] === n);
        return `<button data-wire-port="${n}" ${used >= 0 ? `style="--cable:${cables[used]}" class="used"` : ""}><strong lang="en">channel ${n}</strong><small>${used >= 0 ? gear[names[used]][0] : "livre"}</small></button>`;
      }).join("")}</div></div></div>`, `<button id="wire-check" class="primary" ${names.every((n) => r.links[n]) ? "" : "disabled"}>Testar o som</button>`);
      V.$$("[data-wire-source]").forEach((b) => b.onclick = () => {
        r.held = b.dataset.wireSource;
        r.feedback = "";
        V.Audio.sfx("menu");
        this.wireCards();
        T.event("wire-source");
      });
      V.$$("[data-wire-port]").forEach((b) => b.onclick = () => {
        const n = +b.dataset.wirePort, used = names.find((x) => r.links[x] === n);
        if (!r.held) {
          if (used) {
            delete r.links[used];
            r.held = used;
          } else return mark("Primeiro toque num instrumento.");
        } else {
          if (used) delete r.links[used];
          r.links[r.held] = n;
          r.held = null;
          r.moves++;
        }
        r.feedback = "";
        V.Audio.drum("hat");
        V.Save.save();
        this.wireCards();
        T.event("wire-port");
      });
      on("classic-hint", () => U.hint("wires:" + r.id, ["Comece pela pista que diz o número exato do canal.", "“Next to” é ao lado, “before” é antes, “after” é depois e “last” é o último.", () => {
        const i = puzzle.solution.findIndex((n, k) => r.links[n] !== k + 1);
        return i < 0 ? "Tudo no lugar. Teste o som!" : "O canal " + (i + 1) + " é do instrumento " + puzzle.solution[i] + ".";
      }], "#classic-feedback"));
      on("wire-check", () => {
        const right = puzzle.solution.filter((n, i) => r.links[n] === i + 1).length;
        if (right < 4) return mark((right ? right + " de 4 canais certos. " : "Nenhum canal certo ainda. ") + "Releia as pistas.", true);
        [60, 64, 67, 72].forEach((n, i) => V.Audio.note(n, 0.4, "triangle", 0.4, "sfx", i * 0.14));
        this.finish("Som restaurado!", "Cada instrumento voltou ao seu canal. Agora a banda pode ensaiar.");
      });
    };
    const common = (id) => {
      const old = T.definitions["classic:" + id];
      return { ...old };
    };
    T.define("classic:wires", { ...common("wires"), steps: [
      { title: "Escolha um instrumento", text: "As pistas em inglês dizem onde cada um vai. O tambor (drum) fica no canal 2.", target: '[data-wire-source="drum"]', allow: '[data-wire-source="drum"]', event: "wire-source" },
      { title: "Ligue ao canal", text: "Toque em channel 2. Se errar, é só ligar de novo.", target: '[data-wire-port="2"]', allow: '[data-wire-port="2"]', event: "wire-port", after: "O cabo aparece ligado. Na partida, use as pistas para ligar os quatro e teste o som." }
    ] });

    // ---- The labels of the investigation follow the challenge that really opens ----------------
    const label = (id) => authored[V.content.chapters[id - 1]?.minigame];
    const objectives = V.Quests.objectives.bind(V.Quests);
    V.Quests.objectives = function(id) {
      const out = objectives(id);
      if (out[2] && label(id)) out[2].label = "No terminal, complete " + label(id)[0] + ".";
      return out;
    };
    const guide = V.ObjectiveGuide.main.bind(V.ObjectiveGuide);
    V.ObjectiveGuide.main = function(id) {
      const o = guide(id);
      if (o?.key === "station-" + id && label(id)) o.label = "Ir ao terminal: " + label(id)[0];
      return o;
    };
    // The brief still promised four walkways; the challenge has its own goal now.
    const brief = P.brief.bind(P);
    P.brief = (game, done, context, why) => brief(game, done, context, why?.replace("e atravesse as quatro rotas", "").replaceAll("as quatro passarelas", "as passarelas"));
  })();
});
