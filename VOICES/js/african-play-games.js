/* Registered module: african-play-games */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("african-play-games", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, P = V.Playground, D = V.PlaygroundData, A = V.AfricanPlayArt, B = V.AfricanPlayData;
    const games = [
      { id: "terra-mar", title: "Terra-Mar", tag: "MO\xC7AMBIQUE \xB7 ESCUTA E MOVIMENTO", keys: "A / \u2190: terra \xB7 D / \u2192: mar \xB7 espa\xE7o: saltar no mesmo lado", description: "Ou\xE7a a chamada, salte entre terra e mar e fique atento \xE0s repeti\xE7\xF5es. Uma linha no ch\xE3o vira uma disputa de aten\xE7\xE3o.", goal: "Acerte as chamadas em tr\xEAs fases, com saltos, repeti\xE7\xF5es e novas combina\xE7\xF5es." },
      { id: "fogo-montanha", title: "Fogo na Montanha", tag: "TANZ\xC2NIA \xB7 PALAVRA-CHAVE E ATEN\xC7\xC3O", keys: "A: responder \xB7 S: pular de costas \xB7 D: pular e virar", description: "A palavra-chave muda a resposta: responda parado, pule de costas ou vire no salto. Escute a frase inteira.", goal: "Distinga as tr\xEAs respostas e reconhe\xE7a a palavra-chave dentro de diferentes frases." },
      { id: "matacuzana", title: "Matacuzana", tag: "MO\xC7AMBIQUE \xB7 LAN\xC7AR, RECOLHER, APANHAR", keys: "Espa\xE7o: lan\xE7ar / apanhar \xB7 E: retirar uma pedra do centro", description: "Lance sua pedrinha, recolha outra do centro e apanhe a primeira na descida. Veja a trajet\xF3ria e encontre o momento certo.", goal: "Recolha uma pedra por lan\xE7amento, sem deixar a pedra a\xE9rea cair." },
      { id: "roda-jo", title: "Escravos de J\xF3 \xB7 roda cantada", tag: "BRASIL \xB7 RITMO E COOPERA\xC7\xC3O", keys: "\u2192 / D: passar \xB7 espa\xE7o: segurar \xB7 \u2190 / A: voltar", description: "Entre na roda, passe o bloco no pulso e acompanhe as pausas e o vai-volta-vai. Os gestos dos colegas continuam o seu movimento.", goal: "Mantenha a roda em sincronia com um arranjo percussivo pr\xF3prio do VOICES." },
      { id: "ampe", title: "Ampe", tag: "GANA \xB7 PALMAS, SALTO E ESCOLHA", keys: "Espa\xE7o: palmas \xB7 A / \u2190: seu p\xE9 esquerdo \xB7 D / \u2192: seu p\xE9 direito", description: "Bata palmas, salte e avance um p\xE9. Compare com a colega, marque pontos como desafiante e acompanhe a troca de lideran\xE7a.", goal: "Complete os duelos seguindo a variante do anexo Lunetas: p\xE9s iguais d\xE3o ponto ao desafiante." }
    ];
    for (const g of games) {
      Object.assign(g, { color: "#d8b76c", stages: 3, playCulture: true, icon: "capoeira" });
      if (!D.games.some((x) => x.id === g.id)) D.games.push(g);
      if (!V.Quests.achievements.some((x) => x.id === "play-all-" + g.id)) V.Quests.achievements.push({ id: "play-all-" + g.id, title: "Emblema \xB7 " + g.title, desc: "Conclua as tr\xEAs fases de " + g.title + ".", index: 8 });
    }
    const guides = {
      "terra-mar": [["Pule para a terra", "A linha separa dois lados secos do p\xE1tio. A \xE1rea azul representa o mar.", "Use A, \u2190 ou Terra.", "terra-land"], ["Agora, para o mar", "O l\xEDder mudou a chamada. O personagem precisa mudar para o lado indicado.", "Use D, \u2192 ou Mar.", "terra-sea"], ["A chamada pode repetir", "Mar de novo continua sendo mar. Voc\xEA pode saltar no pr\xF3prio lado.", "Permane\xE7a no mar e use espa\xE7o ou Mesmo lado.", "terra-repeat"]],
      "fogo-montanha": [["Fogo na montanha", "Nesta chamada, pule e responda, mantendo as costas para o l\xEDder.", "Escolha Pular de costas \xB7 S.", "fogo-jump"], ["Outro lugar, outro gesto", "Sem a palavra-chave, uma chamada sobre a escola pede responder sem saltar.", "Escolha Responder parado \xB7 A.", "fogo-still"], ["A palavra-chave tem prioridade", "A palavra combinada \xE9 AZUL. Ela vale em qualquer parte da frase, inclusive depois de montanha.", "Escolha Pular e virar \xB7 D.", "fogo-turn"]],
      "matacuzana": [["Lance a sua pedra", "Uma pedrinha fica com voc\xEA; as outras est\xE3o no centro. Observe a subida e a sombra.", "Use espa\xE7o ou Lan\xE7ar.", "stone-throw"], ["Retire uma do centro", "Enquanto a primeira est\xE1 no ar, recolha UMA pedra do c\xEDrculo.", "Use E ou Retirar uma pedra.", "stone-pick"], ["Apanhe na descida", "O anel verde indica quando a pedra volta \xE0 altura da m\xE3o. O treino espera por voc\xEA.", "Use espa\xE7o ou Apanhar quando o anel ficar verde.", "stone-catch"]],
      "roda-jo": [["Passe no pulso", "Cada participante tem um bloco. A marca dourada indica o instante da sua passagem.", "Espere a marca e use \u2192, D ou Passar.", "jo-pass"], ["A pausa tamb\xE9m \xE9 ritmo", "O sinal Segurar pede conservar o bloco durante esse pulso.", "Na marca dourada, use espa\xE7o ou Segurar.", "jo-hold"], ["Vai, volta e vai", "Neste gesto combinado, o bloco avan\xE7a, volta e segue. Cada seta tem seu pr\xF3prio pulso.", "Acompanhe \u2192, \u2190, \u2192 nos tr\xEAs sinais dourados.", "jo-zig"]],
      "ampe": [["Palmas antes do salto", "Duas pessoas ficam frente a frente. A colega j\xE1 escolheu seu p\xE9, sem conhecer a sua escolha.", "Use espa\xE7o ou Palmas e salto.", "ampe-clap"], ["Esquerda do seu corpo", "Voc\xEAs est\xE3o frente a frente: o mesmo p\xE9 anat\xF4mico aparece em lados opostos da tela.", "Avance SEU p\xE9 esquerdo com A ou \u2190.", "ampe-left"], ["Fa\xE7a um duelo completo", "Bata palmas e avance o p\xE9 direito. Depois compare os p\xE9s e observe quem lidera.", "Use espa\xE7o, depois D ou \u2192.", "ampe-right"]]
    };
    for (const [id, list] of Object.entries(guides)) D.guides[id] = list.map(([title, text, instruction, event]) => ({ title, text, instruction, event, focus: "game", after: "Gesto reconhecido. Confira o resultado e continue." }));
    const AP = V.AfricanPlay = {
      ids: games.map((g) => g.id),
      has(id) {
        return this.ids.includes(id);
      },
      seed(text) {
        let n = 2166136261;
        for (const ch of String(text)) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
        return n >>> 0 || 1;
      },
      random(r) {
        const d = r.data;
        d.rng = Math.imul(d.rng || this.seed(r.id + ":" + d.stage), 1664525) + 1013904223 >>> 0;
        return d.rng / 4294967296;
      },
      state(stage = 0) {
        return { version: 1, stage: Math.max(0, Math.min(2, stage)), phase: "start", t: 0, delay: 0, hits: 0, round: 0, hearts: 3, rng: 0, pose: 0, flash: 0, done: false };
      },
      goal(r, base = 8) {
        return base + r.data.stage * 2;
      },
      trainingEvent(r) {
        if (r.training) P.event(D.guides[r.game][r.step].event);
      },
      resolve(r, ok, text, points = 100) {
        const d = r.data;
        if (d.phase === "feedback" || d.done) return;
        d.flash = 0.55;
        if (ok) {
          P.hit(points);
          P.feedback(text);
          if (r.training) {
            this.trainingEvent(r);
            return;
          }
          d.hits++;
        } else {
          P.feedback(text, true);
          if (r.training) {
            d.t = 0;
            return;
          }
          d.hearts--;
        }
        d.round++;
        d.phase = "feedback";
        d.delay = 0.85;
        d.pendingFinish = d.hits >= d.goal;
        d.pendingRetry = d.hearts <= 0;
      },
      update(r, dt, next) {
        const d = r.data;
        d.flash = Math.max(0, d.flash - dt);
        if (d.startScore === void 0) d.startScore = r.score;
        if (d.done) return true;
        if (d.phase === "start") {
          next();
          return true;
        }
        if (d.phase !== "feedback") return false;
        d.delay -= dt;
        if (d.delay > 0) return true;
        if (d.pendingRetry) {
          d.pendingRetry = false;
          this.retry(r);
          return true;
        }
        if (d.pendingFinish) {
          d.done = true;
          P.stageClear(r, d.stage);
          P.finish();
          return true;
        }
        next();
        return true;
      },
      retry(r) {
        const d = r.data;
        V.UI.modal("Vamos tentar outra rodada?", P.game(r.game).title, "<p>As tr\xEAs tentativas desta fase terminaram. Voc\xEA pode repetir ou usar o modo tranquilo para praticar sem pressa.</p>", '<button id="af-play-retry" class="primary">Repetir fase</button><button id="af-play-calm" class="secondary">Repetir sem pressa</button><button id="af-play-leave" class="secondary">Voltar aos desafios</button>');
        V.UI.onClose = () => {
          P.ensure().current = null;
          P.detach();
          P.save();
        };
        const again = (calm) => {
          V.UI.onClose = null;
          V.UI.close();
          r.score = d.startScore || 0;
          r.combo = 0;
          r.data = P.controllers[r.game].create(false, d.stage);
          r.calm = calm || r.calm;
          P.attach(r);
        };
        V.$("#af-play-retry").onclick = () => again(false);
        V.$("#af-play-calm").onclick = () => again(true);
        V.$("#af-play-leave").onclick = () => {
          V.UI.close();
          P.menu();
        };
      },
      bar(c, value, label, color = "#e8bd6f") {
        c.fillStyle = "#173f36e8";
        c.fillRect(300, 481, 360, 36);
        c.fillStyle = "#56715b";
        c.fillRect(312, 490, 336, 8);
        c.fillStyle = color;
        c.fillRect(312, 490, 336 * V.clamp(value, 0, 1), 8);
        P.text(c, label, 480, 508, 12, "#f5e5c1");
      },
      cue(c, text, small = "") {
        c.fillStyle = "#1d473ee8";
        c.fillRect(135, 24, 690, 76);
        c.strokeStyle = "#d3b572";
        c.lineWidth = 2;
        c.strokeRect(135, 24, 690, 76);
        P.text(c, text, 480, 53, text.length > 32 ? 23 : 29, "#fff0cc");
        if (small) P.text(c, small, 480, 81, 14, "#d9e1be");
      },
      hearts(r) {
        return r.training ? "Treino sem perdas" : (r.calm ? "Sem pressa \xB7 " : "") + r.data.hearts + " tentativa" + (r.data.hearts === 1 ? "" : "s") + " \xB7 fase " + (r.data.stage + 1) + "/3";
      },
      button(host, id, label, action, arg) {
        host.append(P.button(id, label, () => P.action(action, arg)));
      },
      fireRule(text, keyword) {
        const clean = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), t = clean(text), k = clean(keyword);
        return k && (" " + t + " ").includes(" " + k + " ") ? 2 : t === "fogo na montanha" ? 0 : 1;
      },
      ampeResult(leader, playerFoot, peerFoot) {
        const same = playerFoot === peerFoot, scorer = same ? 1 - leader : null;
        return { same, scorer, leader: same ? scorer : leader };
      }
    };
    const terra = P.controllers["terra-mar"] = {
      create(training, stage = 0) {
        return { ...AP.state(stage), side: 0, x: 285, want: 0, jump: 0, goal: 8 + stage * 2, duration: 2.35 };
      },
      next(r) {
        const d = r.data;
        d.phase = "answer";
        d.t = 0;
        d.want = r.training ? [0, 1, 1][r.step] : d.round % 4 === 2 ? d.want : Math.floor(AP.random(r) * 2);
        if (r.training) {
          d.side = r.step === 0 ? 1 : r.step === 1 ? 0 : 1;
          d.x = d.side ? 675 : 285;
        }
        d.duration = Math.max(0.9, 2.35 - d.stage * 0.25 - P.difficulty(r) * 0.18);
      },
      guideStep(r) {
        this.next(r);
      },
      update(r, dt) {
        const d = r.data;
        d.jump = Math.max(0, d.jump - dt);
        d.x += ((d.side ? 675 : 285) - d.x) * Math.min(1, dt * 10);
        if (AP.update(r, dt, () => this.next(r))) return;
        d.t += dt;
        if (r.training || r.calm) d.t = Math.min(d.t, d.duration * 0.55);
        else if (d.t >= d.duration) AP.resolve(r, d.side === d.want, d.side === d.want ? "Voc\xEA permaneceu no lado chamado." : "A chamada era " + (d.want ? "mar." : "terra."));
      },
      action(r, name, side) {
        if (name !== "bank" || r.data.phase !== "answer") return;
        const d = r.data;
        r.moves++;
        d.side = side === 2 ? d.side : side;
        d.jump = 0.48;
        AP.resolve(r, d.side === d.want, d.side === d.want ? "\u2713 " + (d.want ? "Mar \xB7 sea" : "Terra \xB7 land") + "!" : (d.want ? "Mar" : "Terra") + " era o lado chamado.");
      },
      model(r) {
        return { request: r.data.want ? "MAR \xB7 SEA" : "TERRA \xB7 LAND", support: AP.hearts(r), progress: r.data.hits, total: r.data.goal, hint: "Chamadas repetidas permitem saltar no mesmo lado." };
      },
      draw(c, r) {
        const d = r.data;
        A.background(c, "terra-mar");
        AP.cue(c, d.want ? "MAR \xB7 SEA" : "TERRA \xB7 LAND", "A linha divide dois lados secos do p\xE1tio");
        V.ChallengeScenes.sign(c, "TERRA / LAND", 285, 180, { size: 17, kind: "dark" });
        V.ChallengeScenes.sign(c, "MAR / SEA", 675, 180, { size: 17, kind: "dark" });
        for (let i = 0; i < 4; i++) {
          const side = d.phase === "feedback" ? d.want : 0;
          A.person(c, i, d.phase === "feedback" ? 6 : 0, (side ? 560 : 190) + i * 54, 285 + i % 2 * 42, 72, d.phase === "feedback" && !V.settings.reducedMotion ? 15 : 0);
        }
        const z = V.settings.reducedMotion ? 0 : Math.sin(Math.PI * (1 - d.jump / 0.48)) * 58;
        A.player(c, r, d.x, 437, d.jump > 0 ? "clap" : "front", 108, d.jump > 0 ? z : 0);
        AP.bar(c, 1 - d.t / d.duration, r.calm || r.training ? "Responda no seu tempo" : "Tempo da chamada");
      },
      controls(r, h) {
        AP.button(h, "af-land", "\u2190 Terra \xB7 A", "bank", 0);
        AP.button(h, "af-same", "Mesmo lado \xB7 espa\xE7o", "bank", 2);
        AP.button(h, "af-sea", "Mar \xB7 D \u2192", "bank", 1);
      },
      key(r, k, e) {
        if (e.repeat) return true;
        const n = { a: 0, arrowleft: 0, d: 1, arrowright: 1, " ": 2 }[k];
        if (n === void 0) return false;
        this.action(r, "bank", n);
        return true;
      },
      hint(r) {
        P.feedback("A palavra do l\xEDder \xE9 " + (r.data.want ? "mar (sea). Use D ou \u2192." : "terra (land). Use A ou \u2190.") + " Se j\xE1 est\xE1 desse lado, espa\xE7o mant\xE9m o lado.");
      },
      spot(r) {
        return { x: r.data.x, y: 355, w: 190, h: 170 };
      }
    };
    const fire = P.controllers["fogo-montanha"] = {
      create(training, stage = 0) {
        return { ...AP.state(stage), goal: 8 + stage * 2, want: 0, cue: { pt: "Fogo na montanha!", en: "Fire on the mountain!" }, keyword: "barco", keywordEn: "boat", response: null, duration: 3 };
      },
      next(r) {
        const d = r.data;
        d.phase = "answer";
        d.t = 0;
        d.response = null;
        const keys = [["barco", "boat"], ["azul", "blue"], ["rio", "river"]];
        [d.keyword, d.keywordEn] = r.training ? ["azul", "blue"] : keys[d.stage];
        const list = [{ pt: "Fogo na montanha!", en: "Fire on the mountain!" }, { pt: "Fogo na escola!", en: "Fire at the school!" }, { pt: "Fogo no jardim!", en: "Fire in the garden!" }, { pt: d.keyword === "barco" ? "Fogo no barco!" : d.keyword === "azul" ? "Fogo no barco azul!" : "Fogo na escola do rio!", en: d.keyword === "barco" ? "Fire on the boat!" : d.keyword === "azul" ? "Fire on the blue boat!" : "Fire at the river school!" }, { pt: d.keyword === "azul" ? "Fogo na montanha azul!" : "Fogo no " + d.keyword + "!", en: d.keyword === "azul" ? "Fire on the blue mountain!" : "Fire at the " + d.keywordEn + "!" }];
        d.cue = r.training ? [list[0], list[1], list[4]][r.step] : list[Math.floor(AP.random(r) * list.length)];
        d.want = AP.fireRule(d.cue.pt, d.keyword);
        d.duration = Math.max(1.1, 3 - d.stage * 0.25 - P.difficulty(r) * 0.22);
      },
      guideStep(r) {
        this.next(r);
      },
      update(r, dt) {
        if (AP.update(r, dt, () => this.next(r))) return;
        const d = r.data;
        d.t += dt;
        if (r.training || r.calm) d.t = Math.min(d.t, d.duration * 0.55);
        else if (d.t >= d.duration) AP.resolve(r, false, "A chamada terminou. Leia a frase inteira e tente a pr\xF3xima.");
      },
      action(r, name, choice) {
        const d = r.data;
        if (name !== "fire-answer" || d.phase !== "answer") return;
        r.moves++;
        d.response = choice;
        const names = ["pular de costas", "responder sem pular", "pular e virar"];
        AP.resolve(r, choice === d.want, choice === d.want ? "\u2713 Fogo! " + names[choice] + "." : "Esta chamada pedia " + names[d.want] + ".");
      },
      model(r) {
        const d = r.data;
        return { request: r.translations ? d.cue.pt : d.cue.en, support: "Palavra-chave: " + d.keyword.toUpperCase() + " / " + d.keywordEn.toUpperCase() + " \xB7 " + AP.hearts(r), progress: d.hits, total: d.goal, hint: "A palavra-chave tem prioridade, em qualquer parte da frase." };
      },
      draw(c, r) {
        const d = r.data;
        A.background(c, "fogo-montanha");
        AP.cue(c, r.translations ? d.cue.pt : d.cue.en, "PALAVRA-CHAVE \xB7 " + d.keyword.toUpperCase() + " / " + d.keywordEn.toUpperCase());
        A.person(c, 2, 0, 480, 282, 95);
        V.ChallengeScenes.sign(c, "L\xEDder", 480, 298, { size: 14, kind: "dark" });
        const answered = d.phase === "feedback" || r.training && r.ack, jump = answered && d.response !== 1 && !V.settings.reducedMotion ? r.training ? 25 : Math.sin(Math.PI * (1 - d.delay / 0.85)) * 35 : 0;
        for (let i = 0; i < 4; i++) A.person(c, i, answered && d.response === 2 ? 0 : 1, 250 + i * 150, 347, 85, jump);
        const turn = answered && d.response === 2;
        A.player(c, r, 480, 438, turn ? "front" : "back", 105, jump);
        AP.bar(c, 1 - d.t / d.duration, r.training || r.calm ? "A palavra-chave pode estar no meio da frase" : "Tempo para responder");
      },
      controls(r, h) {
        AP.button(h, "af-fire-still", "Responder parado \xB7 A", "fire-answer", 1);
        AP.button(h, "af-fire-jump", "Pular de costas \xB7 S", "fire-answer", 0);
        AP.button(h, "af-fire-turn", "Pular e virar \xB7 D", "fire-answer", 2);
      },
      key(r, k, e) {
        if (e.repeat) return true;
        const n = { a: 1, s: 0, d: 2, "1": 1, "2": 0, "3": 2 }[k];
        if (n === void 0) return false;
        this.action(r, "fire-answer", n);
        return true;
      },
      hint(r) {
        P.feedback("Palavra-chave primeiro: " + r.data.keyword + ". " + ["A chamada normal pede pular de costas.", "Outro lugar, sem a palavra-chave: responda parado.", "A palavra-chave apareceu: pule e vire."][r.data.want]);
      },
      spot() {
        return { x: 480, y: 345, w: 500, h: 190 };
      }
    };
    const stones = P.controllers.matacuzana = {
      create(training, stage = 0) {
        return { ...AP.state(stage), phase: "ready", goal: 6 + stage * 2, picked: false, air: 0, duration: 1.65, flight: 0 };
      },
      next(r) {
        Object.assign(r.data, { phase: "ready", air: 0, picked: false, flight: 0 });
      },
      guideStep(r) {
        const d = r.data;
        d.phase = r.step === 0 ? "ready" : "air";
        d.air = r.step === 2 ? d.duration * 0.83 : d.duration * 0.2;
        d.picked = r.step === 2;
      },
      update(r, dt) {
        const d = r.data;
        d.flight = Math.max(0, d.flight - dt);
        if (AP.update(r, dt, () => this.next(r))) return;
        if (d.phase !== "air") return;
        d.air += dt;
        if (r.training || r.calm) d.air = Math.min(d.air, d.duration * 0.91);
        else if (d.air >= d.duration) {
          d.phase = "air";
          AP.resolve(r, false, "A pedra caiu. Lance, recolha uma e apanhe na descida.");
        }
      },
      action(r, name) {
        const d = r.data;
        if (d.done || d.phase === "feedback") return;
        if (name === "stone-pick") {
          if (d.phase !== "air" || d.picked) return;
          r.moves++;
          d.picked = true;
          P.feedback("Uma pedra retirada do centro. Agora apanhe a que est\xE1 no ar.");
          if (r.training) P.event("stone-pick");
          return;
        }
        if (name !== "stone-main") return;
        if (d.phase === "ready") {
          r.moves++;
          d.phase = "air";
          d.air = 0;
          d.picked = false;
          d.duration = Math.max(1.1, 1.85 - d.stage * 0.16 - P.difficulty(r) * 0.1);
          V.Audio.sfx("menu");
          if (r.training) P.event("stone-throw");
          return;
        }
        if (d.phase === "air") {
          r.moves++;
          const ready = d.air / d.duration >= 0.8 && d.air <= d.duration;
          if (!d.picked) {
            P.feedback("Retire uma pedra do centro antes de apanhar a pedra a\xE9rea.");
            return;
          }
          if (!ready) {
            P.feedback("Espere a descida. O anel verde marca a altura da m\xE3o.");
            if (!r.training && !r.calm && d.air / d.duration < 0.4) AP.resolve(r, false, "Apanhar cedo demais interrompeu o lan\xE7amento.");
            return;
          }
          d.flight = r.training ? 0 : 0.7;
          d.phase = "caught";
          AP.resolve(r, true, "\u2713 Uma pedra recolhida e a outra de volta \xE0 m\xE3o!", 140);
        }
      },
      model(r) {
        const d = r.data;
        return { request: d.phase === "ready" ? "Lance a pedra para come\xE7ar" : d.phase === "air" ? d.picked ? "Apanhe a pedra na descida" : "Retire UMA pedra do centro" : "Uma pedra por lan\xE7amento", support: AP.hearts(r) + " \xB7 Throw \u2192 collect \u2192 catch", progress: d.hits, total: d.goal, hint: "Observe a pedra a\xE9rea e o anel verde na descida." };
      },
      draw(c, r) {
        const d = r.data;
        A.background(c, "matacuzana");
        AP.cue(c, d.phase === "ready" ? "Lan\xE7ar \u2192 recolher \u2192 apanhar" : d.phase === "air" ? d.picked ? "Agora, apanhe na descida!" : "Retire UMA pedra do centro" : "Boa coordena\xE7\xE3o!", AP.hearts(r));
        A.person(c, 1, d.phase === "air" && d.picked ? 7 : 0, 322, 417, 133);
        A.player(c, r, 650, 417, d.phase === "air" ? "clap" : "front", 116);
        A.prop(c, 4, 795, 444, 115, 85);
        for (let i = 0; i < Math.min(8, d.goal - d.hits); i++) {
          if (d.picked && i === 0) continue;
          const a = i * 2.4;
          A.prop(c, 1, 470 + Math.cos(a) * (25 + i * 4), 359 + Math.sin(a) * 20, 23, 18);
        }
        const ratio = d.phase === "air" ? d.air / d.duration : 0, sy = 411 - Math.sin(Math.PI * ratio) * 192;
        if (d.phase === "air") {
          V.SceneShadows.contact(c, 650, 420, 10 + Math.sin(Math.PI * ratio) * 6, 4, 0.2);
          A.prop(c, 1, 650, sy, 28, 25, false);
          const catchable = ratio >= 0.8;
          c.strokeStyle = catchable ? "#a9f7bf" : "#ecd69c";
          c.lineWidth = 4;
          c.beginPath();
          c.arc(650, sy - 12, 22, 0, Math.PI * 2);
          c.stroke();
          if (catchable) V.ChallengeScenes.sign(c, "APANHAR / CATCH", 650, sy - 47, { size: 17, kind: "dark" });
        }
        if (d.flight > 0) {
          const t = 1 - d.flight / 0.7;
          A.prop(c, 1, 470 + 325 * t, 355 + 90 * t - Math.sin(Math.PI * t) * 60, 23, 19, false);
        }
        AP.bar(c, d.phase === "air" ? ratio : 0, d.phase === "air" ? ratio >= 0.8 ? "Altura da m\xE3o \xB7 APANHE" : "Subindo / descendo" : "Uma pedra retirada a cada lan\xE7amento");
      },
      controls(r, h) {
        AP.button(h, "af-stone-main", "Lan\xE7ar / apanhar \xB7 espa\xE7o", "stone-main");
        AP.button(h, "af-stone-pick", "Retirar uma pedra \xB7 E", "stone-pick");
      },
      hud(r) {
        const d = r.data, b = V.$("#af-stone-main"), p = V.$("#af-stone-pick");
        if (b) b.textContent = d.phase === "ready" ? "Lan\xE7ar \xB7 espa\xE7o" : "Apanhar \xB7 espa\xE7o";
        if (p) p.disabled = d.phase !== "air" || d.picked;
      },
      pointer(r, type, p) {
        if (type !== "down") return;
        if (Math.hypot(p.x - 480, p.y - 360) < 110) this.action(r, "stone-pick");
        else if (p.x > 570) this.action(r, "stone-main");
      },
      key(r, k, e) {
        if (e.repeat) return true;
        if (k === " " || k === "enter") {
          this.action(r, "stone-main");
          return true;
        }
        if (k === "e") {
          this.action(r, "stone-pick");
          return true;
        }
        return false;
      },
      hint(r) {
        P.feedback(r.data.phase === "ready" ? "Espa\xE7o lan\xE7a a pedra." : !r.data.picked ? "Use E para retirar UMA pedra do centro." : "Espere o anel verde na descida; espa\xE7o apanha a pedra.");
      },
      spot(r) {
        return { x: r.step === 1 ? 480 : 650, y: 330, w: 180, h: 210 };
      }
    };
    const jo = P.controllers["roda-jo"] = {
      create(training, stage = 0) {
        return { ...AP.state(stage), goal: 8 + stage * 2, command: "pass", sub: 0, token: 0, travel: 0, pattern: [1], beat: 1.2 };
      },
      next(r) {
        const d = r.data;
        d.phase = "answer";
        d.t = 0;
        d.sub = 0;
        d.command = r.training ? ["pass", "hold", "zig"][r.step] : ["pass", "pass", "hold", "pass", "zig", "pass", "hold", "zig"][(d.round + d.stage) % 8];
        d.pattern = d.command === "zig" ? [1, -1, 1] : d.command === "hold" ? [0] : [1];
        d.beat = Math.max(0.65, 1.22 - d.stage * 0.1 - P.difficulty(r) * 0.07);
      },
      guideStep(r) {
        this.next(r);
      },
      update(r, dt) {
        const d = r.data;
        d.travel = Math.max(0, d.travel - dt);
        if (AP.update(r, dt, () => this.next(r))) return;
        const before = d.t;
        d.t += dt;
        if (before < d.beat && d.t >= d.beat) V.Audio.drum(d.command === "hold" ? "hat" : "kick");
        if (r.training || r.calm) d.t = Math.min(d.t, d.beat);
        else if (d.t > d.beat + 0.3) {
          if (d.pattern[d.sub] === 0) {
            d.sub++;
            AP.resolve(r, true, "\u2713 A pausa manteve a roda no ritmo.");
          } else AP.resolve(r, false, "O pulso passou. Aguarde a marca dourada na pr\xF3xima rodada.");
        }
      },
      action(r, name, direction) {
        const d = r.data;
        if (name !== "jo-move" || d.phase !== "answer") return;
        r.moves++;
        const near = Math.abs(d.t - d.beat) < (r.training || r.calm ? 0.4 : 0.27);
        if (!near) {
          P.feedback("Acompanhe o pulso: espere o bloco chegar \xE0 marca.");
          if (!r.training && !r.calm) AP.resolve(r, false, "O gesto chegou fora do pulso.");
          return;
        }
        if (direction !== d.pattern[d.sub]) {
          AP.resolve(r, false, "Este gesto pedia " + (d.pattern[d.sub] === 0 ? "segurar." : d.pattern[d.sub] === 1 ? "passar para a direita." : "voltar para a esquerda."));
          return;
        }
        d.token = (d.token + direction + 6) % 6;
        d.lastDirection = direction;
        d.travel = 0.55;
        d.sub++;
        if (d.sub === d.pattern.length) AP.resolve(r, true, d.command === "zig" ? "\u2713 Vai, volta e vai: a roda continuou!" : direction === 0 ? "\u2713 A pausa tamb\xE9m faz parte." : "\u2713 Bloco passado no pulso!", d.command === "zig" ? 180 : 110);
        else {
          d.t = 0;
          P.feedback("Continue: " + (d.pattern[d.sub] === -1 ? "volta \u2190" : "vai \u2192"));
          V.Audio.sfx("menu");
        }
      },
      model(r) {
        const d = r.data;
        return { request: d.command === "zig" ? "VAI \u2192 VOLTA \u2190 VAI \u2192" : d.command === "hold" ? "SEGURAR \xB7 HOLD" : "PASSAR \xB7 PASS", support: "Arranjo r\xEDtmico do VOICES \xB7 " + AP.hearts(r), progress: d.hits, total: d.goal, hint: "Cada seta da sequ\xEAncia tem um pulso pr\xF3prio." };
      },
      draw(c, r) {
        const d = r.data;
        A.background(c, "jogos-jo");
        AP.cue(c, d.command === "zig" ? "VAI \u2192 VOLTA \u2190 VAI \u2192" : d.command === "hold" ? "SEGURAR \xB7 HOLD" : "PASSAR \xB7 PASS", "Acompanhe o bloco e a marca dourada");
        const spots = Array.from({ length: 6 }, (_, i) => {
          const a = -Math.PI / 2 + i * Math.PI / 3;
          return { x: 480 + Math.cos(a) * 255, y: 342 + Math.sin(a) * 102, i };
        });
        for (const p of [...spots].sort((a, b) => a.y - b.y)) {
          if (p.i === 3) A.player(c, r, p.x, p.y, "back", 96);
          else A.person(c, p.i % 4, 0, p.x, p.y, 90);
        }
        const t = V.settings.reducedMotion ? 1 : 1 - d.travel / 0.55, travel = t * t * (3 - 2 * t), direction = d.lastDirection || 0;
        for (let i = 0; i < 6; i++) {
          const end = spots[i], start = spots[(i - direction + 6) % 6], sx = 480 + (start.x - 480) * 0.77, sy = 342 + (start.y - 342) * 0.77, ex = 480 + (end.x - 480) * 0.77, ey = 342 + (end.y - 342) * 0.77;
          A.prop(c, 2, sx + (ex - sx) * travel, sy + (ey - sy) * travel - 8 - Math.sin(Math.PI * t) * 15, 31, 29, false);
        }
        const progress = Math.min(1, d.t / d.beat), x = 280 + 400 * progress;
        c.fillStyle = "#224b3ce6";
        c.fillRect(260, 458, 440, 38);
        c.strokeStyle = "#f3d383";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(680, 477, 20, 0, Math.PI * 2);
        c.stroke();
        A.prop(c, 2, x, 493, 39, 36, false);
        if (Math.abs(d.t - d.beat) < 0.26) {
          c.strokeStyle = "#fff3b0";
          c.lineWidth = 2;
          c.beginPath();
          c.arc(680, 477, 27, 0, Math.PI * 2);
          c.stroke();
        }
        P.text(c, d.command === "zig" ? "Gesto " + Math.min(3, d.sub + 1) + "/3" : "Seu pulso", 480, 523, 17, "#f8e8c2");
      },
      controls(r, h) {
        AP.button(h, "af-jo-back", "\u2190 Voltar \xB7 A", "jo-move", -1);
        AP.button(h, "af-jo-hold", "Segurar \xB7 espa\xE7o", "jo-move", 0);
        AP.button(h, "af-jo-pass", "Passar \xB7 D \u2192", "jo-move", 1);
      },
      key(r, k, e) {
        if (e.repeat) return true;
        const n = { a: -1, arrowleft: -1, d: 1, arrowright: 1, " ": 0 }[k];
        if (n === void 0) return false;
        this.action(r, "jo-move", n);
        return true;
      },
      hint(r) {
        P.feedback("Espere o bloco chegar ao c\xEDrculo dourado. " + (r.data.command === "zig" ? "Fa\xE7a direita, esquerda, direita, um gesto por pulso." : r.data.command === "hold" ? "Segure no pulso com espa\xE7o." : "Passe no pulso com D ou \u2192."));
      },
      spot() {
        return { x: 680, y: 477, w: 100, h: 90 };
      }
    };
    const ampe = P.controllers.ampe = {
      create(training, stage = 0) {
        return { ...AP.state(stage), phase: "start", goal: 8 + stage * 2, leader: 1, peer: 1, peerFoot: 0, playerFoot: null, points: [0, 0], reveal: 0, duration: 2.2 };
      },
      next(r) {
        const d = r.data;
        d.phase = "clap";
        d.t = 0;
        d.playerFoot = null;
        d.peerFoot = Math.floor(AP.random(r) * 2);
        if (d.nextPeer !== void 0) {
          d.peer = d.nextPeer;
          delete d.nextPeer;
        }
        d.duration = Math.max(1.2, 2.2 - d.stage * 0.22 - P.difficulty(r) * 0.15);
      },
      guideStep(r) {
        const d = r.data;
        if (r.step === 1) {
          d.phase = "choice";
          d.t = 0;
          d.playerFoot = null;
          d.peerFoot = 0;
        } else this.next(r);
      },
      update(r, dt) {
        const d = r.data;
        d.jump = Math.max(0, (d.jump || 0) - dt);
        if (AP.update(r, dt, () => this.next(r))) return;
        if (d.phase === "choice") {
          d.t += dt;
          if (r.training || r.calm) d.t = Math.min(d.t, d.duration * 0.5);
          else if (d.t > d.duration) AP.resolve(r, false, "O salto passou sem a escolha de um p\xE9. Bata palmas e escolha na pr\xF3xima rodada.");
        } else if (d.phase === "reveal") {
          d.reveal -= dt;
          if (d.reveal <= 0) {
            const result = AP.ampeResult(d.leader, d.playerFoot, d.peerFoot);
            if (result.scorer !== null) d.points[result.scorer]++;
            d.leader = result.leader;
            if (d.leader === 0) d.nextPeer = (d.peer + 1) % 4;
            const text = result.same ? result.scorer === 0 ? "P\xE9s iguais! Ponto seu; voc\xEA lidera." : "P\xE9s iguais! A desafiante pontuou e assume a lideran\xE7a." : "P\xE9s diferentes. " + (d.leader === 0 ? "Voc\xEA continua na lideran\xE7a." : "A l\xEDder continua.");
            AP.resolve(r, true, "\u2713 " + text, result.scorer === 0 ? 160 : 90);
          }
        }
      },
      action(r, name, foot) {
        const d = r.data;
        if (d.done || d.phase === "feedback") return;
        if (name === "ampe-clap" && d.phase === "clap") {
          r.moves++;
          d.phase = "choice";
          d.t = 0;
          d.jump = 0.5;
          V.Audio.sfx("menu");
          if (r.training && r.step === 0) P.event("ampe-clap");
          return;
        }
        if (name !== "ampe-foot" || d.phase !== "choice") return;
        if (r.training && r.step === 1 && foot !== 0 || r.training && r.step === 2 && foot !== 1) {
          P.feedback("Experimente o p\xE9 indicado nesta etapa do treino.");
          return;
        }
        r.moves++;
        d.playerFoot = foot;
        d.phase = "reveal";
        d.reveal = 0.8;
        if (r.training) {
          P.feedback("Seu p\xE9 " + (foot ? "direito" : "esquerdo") + " foi escolhido. Compare os p\xE9s anat\xF4micos.");
          AP.trainingEvent(r);
        }
      },
      model(r) {
        const d = r.data;
        return { request: d.phase === "clap" ? "PALMAS E SALTO \xB7 CLAP AND JUMP" : d.phase === "choice" ? "ESCOLHA SEU P\xC9 \xB7 LEFT OU RIGHT" : d.playerFoot === d.peerFoot ? "P\xC9S IGUAIS" : "COMPARE OS P\xC9S", support: "Voc\xEA " + d.points[0] + " \xD7 " + d.points[1] + " Colega \xB7 " + (d.leader === 0 ? "Voc\xEA lidera" : "Voc\xEA desafia") + " \xB7 " + AP.hearts(r), progress: d.hits, total: d.goal, hint: "P\xE9s iguais d\xE3o ponto ao desafiante e trocam a lideran\xE7a." };
      },
      draw(c, r) {
        const d = r.data;
        A.background(c, "ampe");
        AP.cue(c, d.phase === "clap" ? "PALMAS E SALTO" : d.phase === "choice" ? "SEU P\xC9 ESQUERDO OU DIREITO?" : "COMPARE OS P\xC9S", "P\xE9s iguais: ponto ao desafiante \xB7 variante Lunetas");
        for (let i = 0; i < 4; i++) A.person(c, i, 0, 145 + i * 220, 262, 65);
        const revealed = d.playerFoot !== null, peerPose = revealed ? 2 + d.peerFoot : d.phase === "choice" ? 6 : 0;
        const jump = d.phase === "choice" && !V.settings.reducedMotion ? Math.sin(Math.PI * (1 - (d.jump || 0) / 0.5)) * 32 : 0;
        A.person(c, d.peer, peerPose, 480, 333, 132, jump);
        A.player(c, r, 480, 445, revealed ? d.playerFoot === 0 ? "back-left" : "back-right" : "back", 130, jump);
        V.ChallengeScenes.sign(c, d.leader === 0 ? "Colega \xB7 desafiante" : "Colega \xB7 l\xEDder", 480, 180, { size: 17, kind: "dark" });
        V.ChallengeScenes.sign(c, d.leader === 0 ? "Voc\xEA \xB7 l\xEDder" : "Voc\xEA \xB7 desafiante", 480, 466, { size: 17, kind: "dark" });
        if (revealed) {
          const foot = (left, x, y, label) => {
            c.fillStyle = left ? "#244f54" : "#865337";
            c.fillRect(x - 53, y - 13, 106, 27);
            P.text(c, label, x, y, 13, "#fff2cd");
          };
          foot(d.peerFoot === 0, d.peerFoot === 0 ? 535 : 425, 335, d.peerFoot === 0 ? "ESQUERDO" : "DIREITO");
          foot(d.playerFoot === 0, d.playerFoot === 0 ? 425 : 535, 430, d.playerFoot === 0 ? "ESQUERDO" : "DIREITO");
        }
        AP.bar(c, d.phase === "choice" ? 1 - d.t / d.duration : 1, "Mesma anatomia, lados espelhados na tela");
      },
      controls(r, h) {
        AP.button(h, "af-ampe-clap", "Palmas e salto \xB7 espa\xE7o", "ampe-clap");
        AP.button(h, "af-ampe-left", "Seu p\xE9 esquerdo \xB7 A", "ampe-foot", 0);
        AP.button(h, "af-ampe-right", "Seu p\xE9 direito \xB7 D", "ampe-foot", 1);
      },
      hud(r) {
        const phase = r.data.phase;
        const b = V.$("#af-ampe-clap"), l = V.$("#af-ampe-left"), rr = V.$("#af-ampe-right");
        if (b) b.disabled = phase !== "clap";
        if (l) l.disabled = phase !== "choice";
        if (rr) rr.disabled = phase !== "choice";
      },
      key(r, k, e) {
        if (e.repeat) return true;
        if (k === " ") {
          this.action(r, "ampe-clap");
          return true;
        }
        const n = { a: 0, arrowleft: 0, d: 1, arrowright: 1 }[k];
        if (n === void 0) return false;
        this.action(r, "ampe-foot", n);
        return true;
      },
      hint(r) {
        P.feedback(r.data.phase === "clap" ? "Bata palmas com espa\xE7o. Depois escolha seu p\xE9." : "A e D representam esquerda e direita do SEU corpo. A colega j\xE1 escolheu; a compara\xE7\xE3o vem depois da sua escolha.");
      },
      spot() {
        return { x: 480, y: 365, w: 300, h: 235 };
      }
    };
    const make = P.make.bind(P);
    P.make = function(id, ...args) {
      const r = make(id, ...args);
      if (AP.has(id)) {
        r.data = this.controllers[id].create(false, r.startStage || 0);
        r.data.rng = AP.seed(r.id + ":" + r.data.stage);
      }
      return r;
    };
    const attach = P.attach.bind(P);
    P.attach = function(r) {
      if (AP.has(r.game)) {
        const stage = r.arcade ? (r.arcade.start + r.arcade.leg) % 3 : r.startStage || 0;
        if (r.data.version !== 1 || r.arcade && r.data.stage !== stage) r.data = this.controllers[r.game].create(r.training, stage);
        r.data.rng ||= AP.seed(r.id + ":" + r.data.stage);
      }
      return attach(r);
    };
    const guide = P.guide.bind(P);
    P.guide = function() {
      const r = this.active;
      if (!r?.training || !AP.has(r.game)) return guide();
      const s = D.guides[r.game][r.step], targets = { "terra-mar": ["#af-land", "#af-sea", "#af-same"], "fogo-montanha": ["#af-fire-jump", "#af-fire-still", "#af-fire-turn"], matacuzana: ["#af-stone-main", "#af-stone-pick", "#af-stone-main"], "roda-jo": ["#af-jo-pass", "#af-jo-hold", "#pg-controls"], ampe: ["#af-ampe-clap", "#af-ampe-left", "#pg-controls"] };
      V.GuideOverlay.show("playground", { ...s, key: "af-play:" + r.game + ":" + r.step, counter: "PIX \xB7 TREINO " + (r.step + 1) + "/" + D.guides[r.game].length, index: r.step, total: D.guides[r.game].length, ack: r.ack, finish: r.step === D.guides[r.game].length - 1, target: targets[r.game][r.step], next: () => this.nextGuide(), skip: () => this.endGuide(true), skipLabel: r.onboarding ? "Voltar \xE0 introdu\xE7\xE3o" : "Pular treino", recover: () => this.hud() });
    };
    const finish = P.finish.bind(P);
    P.finish = function(...args) {
      const r = this.active, result = finish(...args);
      if (r && AP.has(r.game) && (r.finished || r.arcade?.break)) V.PlayMuseum?.recordPlay(r.game);
      return result;
    };
  })();
});
