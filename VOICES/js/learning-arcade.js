/* Registered module: learning-arcade */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("learning-arcade", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, esc = V.escape, L = V.Life, P = V.Progress, C = V.Cozy;
    const records = [
      { id: "machado", figure: "machado", name: "Machado de Assis", year: 1897, title: "Abertura da Academia Brasileira de Letras", summary: "Machado de Assis presidiu a sess\xE3o inaugural da Academia Brasileira de Letras em 20 de julho de 1897. Seu discurso integra o acervo da institui\xE7\xE3o.", en: "The author helped build an academy.", source: "Academia Brasileira de Letras", url: "https://www.academia.org.br/academia/discurso-de-machado-de-assis" },
      { id: "carolina", figure: "carolina", name: "Carolina Maria de Jesus", year: 1960, title: "Publica\xE7\xE3o de Quarto de despejo", summary: "Quarto de despejo: di\xE1rio de uma favelada foi publicado em 19 de agosto de 1960. A escrita de Carolina Maria de Jesus re\xFAne cria\xE7\xE3o liter\xE1ria, observa\xE7\xE3o e experi\xEAncia.", en: "The writer recorded her life in a book.", source: "Instituto Moreira Salles", url: "https://carolinamariadejesus.ims.com.br/quarto-de-despejo/" },
      { id: "katherine-flight", figure: "katherine", name: "Katherine Johnson", year: 1961, title: "C\xE1lculos para o voo de Alan Shepard", summary: "Katherine Johnson calculou a trajet\xF3ria e a janela de lan\xE7amento do voo de Alan Shepard em 1961. Seu trabalho fazia parte de um esfor\xE7o coletivo de pesquisa e engenharia.", en: "The mathematician checked the flight data.", source: "NASA", url: "https://www.nasa.gov/news-release/nasa-dedicates-facility-to-mathematician-presidential-medal-winner-2/" },
      { id: "katherine-orbit", figure: "katherine", name: "Katherine Johnson", year: 1962, title: "Verifica\xE7\xE3o para a miss\xE3o de John Glenn", summary: "Em 1962, Katherine Johnson verificou os c\xE1lculos produzidos por computadores para a miss\xE3o orbital de John Glenn. Conferir resultados era uma parte essencial da miss\xE3o.", en: "She reviewed the data before the flight.", source: "NASA", url: "https://science.nasa.gov/people/katherine-johnson/" }
    ];
    const furnitureRounds = [{ item: "sofa", prop: 17, reference: [{ word: "table", prop: 18, x: 2, y: 1 }], start: [3, 3], goal: [1, 1], command: "Put the sofa to the left of the table.", words: ["sofa", "left", "table"] }, { item: "plant", prop: 23, reference: [{ word: "table", prop: 18, x: 1, y: 2 }], start: [3, 3], goal: [1, 1], command: "Put the plant above the table.", words: ["plant", "above", "table"] }, { item: "bed", prop: 16, reference: [{ word: "window", prop: null, x: 2, y: 0 }], start: [0, 3], goal: [2, 1], command: "Put the bed under the window.", words: ["bed", "under", "window"] }, { item: "chair", prop: 0, family: "neighborhood", reference: [{ word: "sofa", prop: 17, x: 0, y: 1 }, { word: "plant", prop: 23, x: 2, y: 1 }], start: [3, 3], goal: [1, 1], command: "Put the chair between the sofa and the plant.", words: ["chair", "between", "sofa", "plant"] }];
    const games = [{ id: "furniture", subject: "language", title: "Mudan\xE7a em ingl\xEAs", tag: "ESPA\xC7O E PREPOSI\xC7\xD5ES", text: "Abra caixas e organize uma casa seguindo os pedidos em ingl\xEAs. Quatro plantas, m\xF3veis e posi\xE7\xF5es." }, { id: "courier", subject: "language", title: "Correio das Vozes", tag: "EXPLORA\xC7\xC3O E ENTREGAS", text: "Caminhe pela cidade, retire a encomenda certa e complete uma rota de entregas em ingl\xEAs." }, { id: "restoration", subject: "history", title: "Ateli\xEA de retratos", tag: "QUEBRA-CABE\xC7A E MEM\xD3RIA", text: "Restaure mosaicos de retratos e devolva autoria, trajet\xF3ria e fontes \xE0s pe\xE7as do museu." }, { id: "timeline", subject: "history", title: "Oficina do tempo", tag: "INVESTIGA\xC7\xC3O E CRONOLOGIA", text: "Examine documentos, conserte as datas adulteradas e organize uma exposi\xE7\xE3o em ordem cronol\xF3gica." }];
    const Arcade = V.LearningArcade = {
      records,
      games,
      selected: null,
      ensure() {
        const a = P.ensure();
        if (!a) return null;
        if (!a.arcade || typeof a.arcade !== "object" || Array.isArray(a.arcade)) a.arcade = { version: 1, serial: 0, run: null, completed: [] };
        if (!Array.isArray(a.arcade.completed)) a.arcade.completed = [];
        a.arcade.serial = Math.max(0, Math.floor(Number(a.arcade.serial) || 0));
        return a.arcade;
      },
      menu() {
        const a = this.ensure();
        V.UI.modal("Jogos da comunidade", "INGL\xCAS E HIST\xD3RIA \xB7 APRENDER FAZENDO", `${a.run ? `<div class="arcade-resume"><strong>Partida guardada: ${esc(games.find((g) => g.id === a.run.game)?.title || "atividade")}</strong><button id="arcade-resume" class="primary">Retomar partida</button></div>` : ""}<div class="arcade-catalog">${games.map((g, i) => `<button data-arcade-start="${g.id}" class="arcade-card"><span class="arcade-number">0${i + 1}</span><small>${g.tag}</small><strong>${g.title}</strong><p>${g.text}</p><span>${g.subject === "history" ? "Hist\xF3ria" : "Ingl\xEAs"} \xB7 moedas e experi\xEAncia</span></button>`).join("")}</div><p class="note">As partidas ficam salvas ao sair. Sem limite de tempo: observe, experimente e confira as fontes. Ganhe de 30 a 50 moedas ao concluir cada partida.</p>`, '<button id="arcade-classic" class="secondary">Desafios de perguntas</button>');
        V.$$("[data-arcade-start]").forEach((b) => b.onclick = () => this.start(b.dataset.arcadeStart));
        V.$("#arcade-resume")?.addEventListener("click", () => this.resume());
        V.$("#arcade-classic").onclick = () => classicGames();
      },
      start(game) {
        const a = this.ensure();
        if (!games.some((g) => g.id === game)) return false;
        if (a.run) {
          this.resume();
          V.UI.toast("Conclua a partida guardada antes de come\xE7ar outra.");
          return false;
        }
        const r = a.run = { id: "run-" + ++a.serial, game, stage: 0, moves: 0, mistakes: 0, finished: false };
        if (game === "furniture") {
          r.position = furnitureRounds[0].start.slice();
          r.opened = false;
          r.cleared = [];
        }
        if (game === "courier") {
          r.player = [5, 5];
          r.cargo = null;
          r.delivered = [];
          r.tasks = [{ item: "book", to: "library" }, { item: "letter", to: "school" }, { item: "parcel", to: "museum" }];
          if (a.serial % 2 === 0) r.tasks = [{ item: "parcel", to: "museum" }, { item: "book", to: "library" }, { item: "letter", to: "school" }];
        }
        if (game === "restoration") {
          r.deck = ["machado", "carolina", "katherine-flight"];
          r.tiles = this.shuffleTiles(a.serial);
          r.restored = [];
        }
        if (game === "timeline") {
          r.order = a.serial % 2 ? [3, 1, 0, 2] : [2, 0, 3, 1];
          r.dates = records.map((x, i) => x.year + [3, -2, 4, -3][i]);
          r.inspected = [];
          r.selected = 0;
        }
        V.Save.save();
        this.resume();
        return true;
      },
      shuffleTiles(seed) {
        const base = [3, 0, 5, 1, 8, 2, 7, 4, 6];
        for (let i = 0; i < seed % 4; i++) base.push(base.shift());
        return base;
      },
      resume() {
        const r = this.ensure().run;
        if (!r) return this.menu();
        this.selected = null;
        if (r.game === "furniture") this.furniture();
        if (r.game === "courier") this.courier();
        if (r.game === "restoration") this.restoration();
        if (r.game === "timeline") this.timeline();
      },
      footer(extra = "") {
        return extra + '<button id="arcade-pause" class="secondary">Guardar e sair</button>';
      },
      bindPause() {
        if (V.$("#arcade-pause")) V.$("#arcade-pause").onclick = () => {
          V.Save.save();
          V.UI.close();
        };
      },
      keywords(text) {
        return V.settings.translation ? V.PixCollection.wordsHTML(text, "PIX \xB7 palavras do pedido") : "";
      },
      furniture() {
        const r = this.ensure().run;
        if (!r || r.game !== "furniture") return;
        const level = furnitureRounds[r.stage];
        if (!level) return this.finish();
        V.UI.modal("Mudan\xE7a em ingl\xEAs", "C\xD4MODO " + (r.stage + 1) + " / 4", `<div class="arcade-objective"><small>PEDIDO DA MUDAN\xC7A</small><h3 lang="en">${esc(level.command)}</h3>${this.keywords(level.command)}<button id="arcade-inspect-order" class="quiet">Examinar etiquetas do pedido</button></div><div class="arcade-room-layout"><div><canvas id="arcade-room" width="560" height="560" aria-label="Planta com quatro colunas e quatro linhas. Abra a caixa e escolha a posi\xE7\xE3o do m\xF3vel."></canvas><div class="arcade-grid-buttons" aria-label="Posi\xE7\xF5es da planta">${Array.from({ length: 16 }, (_, i) => `<button data-room-cell="${i}" aria-label="Coluna ${i % 4 + 1}, linha ${Math.floor(i / 4) + 1}">${String.fromCharCode(65 + i % 4)}${Math.floor(i / 4) + 1}</button>`).join("")}</div></div><aside><canvas data-activity-preview="think" width="128" height="128" aria-hidden="true"></canvas><p>Abra a caixa e coloque o m\xF3vel no ch\xE3o da planta. Observe os m\xF3veis de refer\xEAncia.</p><button id="arcade-open-box" class="primary">${r.opened ? "\u2713 Caixa aberta" : "Abrir caixa \xB7 " + esc(level.item)}</button><p id="arcade-room-feedback" aria-live="polite"></p></aside></div>`, this.footer('<button id="arcade-room-check" class="primary">Conferir arruma\xE7\xE3o</button>'), true);
        V.$("#arcade-open-box").onclick = () => {
          r.opened = true;
          V.PixCollection.collect(level.item, "Caixa da mudan\xE7a");
          V.Save.save();
          this.furniture();
        };
        V.$("#arcade-inspect-order").onclick = () => {
          for (const word of level.words) V.PixCollection.collect(word, "Etiqueta do pedido da mudan\xE7a");
          this.furniture();
        };
        V.$$("[data-room-cell]").forEach((b) => b.onclick = () => this.placeRoom(+b.dataset.roomCell % 4, Math.floor(+b.dataset.roomCell / 4)));
        V.$("#arcade-room").onclick = (e) => {
          const b = e.currentTarget.getBoundingClientRect();
          this.placeRoom(Math.floor((e.clientX - b.left) / b.width * 4), Math.floor((e.clientY - b.top) / b.height * 4));
        };
        V.$("#arcade-room-check").onclick = () => this.checkRoom();
        this.bindPause();
        this.paintFurniture();
      },
      placeRoom(x, y) {
        const r = this.ensure().run, level = furnitureRounds[r?.stage];
        if (r?.game !== "furniture" || !r.opened || !level || x < 0 || y < 0 || x > 3 || y > 3) return false;
        if (level.reference.some((o) => o.x === x && o.y === y)) {
          V.$("#arcade-room-feedback").textContent = "Este lugar j\xE1 est\xE1 ocupado por uma refer\xEAncia.";
          return false;
        }
        r.position = [x, y];
        r.moves++;
        V.Save.save();
        this.paintFurniture();
        return true;
      },
      checkRoom() {
        const r = this.ensure().run, level = furnitureRounds[r?.stage];
        if (r?.game !== "furniture" || !r.opened || !level) return false;
        if (r.position[0] !== level.goal[0] || r.position[1] !== level.goal[1]) {
          r.mistakes++;
          V.$("#arcade-room-feedback").textContent = "Compare a posi\xE7\xE3o com o pedido em ingl\xEAs. Voc\xEA pode mover o m\xF3vel de novo.";
          V.Audio.sfx("wrong");
          V.Save.save();
          return false;
        }
        r.cleared.push(r.stage);
        r.stage++;
        r.opened = false;
        r.position = (furnitureRounds[r.stage]?.start || [0, 0]).slice();
        V.Audio.sfx("correct");
        V.Save.save();
        if (r.stage === 4) this.finish();
        else this.furniture();
        return true;
      },
      furnitureLevel: (r) => furnitureRounds[r.stage],
      paintFurniture() {
        const r = this.ensure().run, canvas = V.$("#arcade-room");
        if (!canvas || r?.game !== "furniture") return;
        const ctx = canvas.getContext("2d"), level = furnitureRounds[r.stage];
        if (!level) return;
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = "#c8af88";
        ctx.fillRect(0, 0, 560, 560);
        ctx.strokeStyle = "#89765c";
        ctx.lineWidth = 2;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 140, 0);
          ctx.lineTo(i * 140, 560);
          ctx.moveTo(0, i * 140);
          ctx.lineTo(560, i * 140);
          ctx.stroke();
        }
        const prop = (o) => {
          const x = o.x * 140 + 70, y = o.y * 140 + 112;
          if (o.prop === null) {
            ctx.fillStyle = "#466f73";
            ctx.fillRect(x - 43, y - 85, 86, 72);
            ctx.strokeStyle = "#f6dfb0";
            ctx.lineWidth = 7;
            ctx.strokeRect(x - 43, y - 85, 86, 72);
            ctx.beginPath();
            ctx.moveTo(x, y - 85);
            ctx.lineTo(x, y - 13);
            ctx.moveTo(x - 43, y - 49);
            ctx.lineTo(x + 43, y - 49);
            ctx.stroke();
          } else C.prop(ctx, o.family || "home", o.prop, x - 61, y - 115, 122);
          ctx.fillStyle = "#294d40";
          ctx.fillRect(x - 62, y + 4, 124, 22);
          V.Engine.text(ctx, o.word, x, y + 20, "#fcebc0", 14, "center");
        };
        for (const o of level.reference) prop(o);
        if (r.opened) {
          const [x, y] = r.position;
          prop({ word: level.item, prop: level.prop, family: level.family, x, y });
          ctx.strokeStyle = "#3e8a6e";
          ctx.lineWidth = 5;
          ctx.strokeRect(x * 140 + 4, y * 140 + 4, 132, 132);
        } else {
          ctx.fillStyle = "#997449";
          ctx.fillRect(3 * 140 + 25, 3 * 140 + 35, 90, 80);
          ctx.strokeStyle = "#f1d69c";
          ctx.lineWidth = 5;
          ctx.strokeRect(3 * 140 + 25, 3 * 140 + 35, 90, 80);
          V.Engine.text(ctx, "?", 3 * 140 + 70, 3 * 140 + 87, "#f9e3a9", 32, "center");
        }
      },
      stops: { library: [1, 1], school: [5, 1], museum: [9, 1], market: [9, 5], depot: [1, 5] },
      blocked(x, y) {
        return x < 0 || x > 10 || y < 0 || y > 6 || [[3, 2], [3, 3], [3, 4], [7, 2], [7, 3], [7, 4]].some((p) => p[0] === x && p[1] === y);
      },
      courier() {
        const r = this.ensure().run;
        if (r?.game !== "courier") return;
        const task = r.tasks[r.delivered.length];
        if (!task) return this.finish();
        const command = "Take the " + task.item + " to the " + task.to + ".";
        V.UI.modal("Correio das Vozes", "ENTREGA " + (r.delivered.length + 1) + " / " + r.tasks.length, `<div class="arcade-objective"><small>PEDIDO EM INGL\xCAS</small><h3 lang="en">${esc(command)}</h3>${this.keywords(command)}<p>Carga: <strong>${esc(r.cargo || "nenhuma")}</strong> \xB7 Dep\xF3sito: canto inferior esquerdo.</p></div><div class="arcade-courier-layout"><canvas id="arcade-courier" width="704" height="448" tabindex="0" aria-label="Mapa de entregas. Use as setas ou os bot\xF5es para caminhar; E para interagir."></canvas><aside><div class="arcade-dpad"><button data-courier-dir="up" aria-label="Caminhar para cima">\u2191</button><div><button data-courier-dir="left" aria-label="Caminhar para esquerda">\u2190</button><button data-courier-dir="down" aria-label="Caminhar para baixo">\u2193</button><button data-courier-dir="right" aria-label="Caminhar para direita">\u2192</button></div></div><button id="courier-interact" class="primary">Retirar / entregar \xB7 E</button><div id="courier-cargo-options"></div><p id="courier-feedback" aria-live="polite">Caminhe at\xE9 o dep\xF3sito para retirar a encomenda.</p></aside></div>`, this.footer(), true);
        V.$$("[data-courier-dir]").forEach((b) => b.onclick = () => {
          const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[b.dataset.courierDir];
          this.walkCourier(...d);
        });
        V.$("#courier-interact").onclick = () => this.courierInteract();
        V.$("#arcade-courier").onkeydown = (e) => {
          const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0] }[e.key];
          if (d) {
            e.preventDefault();
            e.stopPropagation();
            this.walkCourier(...d);
          }
          if (["e", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            this.courierInteract();
          }
        };
        V.$("#arcade-courier").onclick = (e) => {
          const box = e.currentTarget.getBoundingClientRect(), x = Math.floor((e.clientX - box.left) / box.width * 11), y = Math.floor((e.clientY - box.top) / box.height * 7), dx = x - r.player[0], dy = y - r.player[1];
          if (Math.abs(dx) + Math.abs(dy) === 1) this.walkCourier(dx, dy);
          else if (!dx && !dy) this.courierInteract();
        };
        this.bindPause();
        this.paintCourier();
      },
      walkCourier(dx, dy) {
        const r = this.ensure().run;
        if (r?.game !== "courier" || Math.abs(dx) + Math.abs(dy) !== 1) return false;
        const x = r.player[0] + dx, y = r.player[1] + dy;
        if (this.blocked(x, y)) return false;
        r.player = [x, y];
        r.moves++;
        this.courierDir = dx < 0 ? 1 : dx > 0 ? 2 : dy < 0 ? 3 : 0;
        V.$("#courier-cargo-options").textContent = "";
        V.$("#courier-feedback").textContent = Object.entries(this.stops).find(([, p]) => p[0] === x && p[1] === y)?.[0] || "Siga o mapa e confira o destino do pedido.";
        V.Save.save();
        return true;
      },
      courierInteract() {
        const r = this.ensure().run;
        if (r?.game !== "courier") return false;
        const at = Object.entries(this.stops).find(([, p]) => p[0] === r.player[0] && p[1] === r.player[1])?.[0], task = r.tasks[r.delivered.length], feedback = V.$("#courier-feedback");
        if (at === "depot") {
          if (r.cargo) {
            r.cargo = null;
            V.Save.save();
            feedback.textContent = "Encomenda devolvida. Escolha outra caixa.";
          }
          V.$("#courier-cargo-options").innerHTML = ["book", "letter", "parcel"].map((item) => `<button data-courier-cargo="${item}" class="secondary">Retirar ${item}</button>`).join("");
          V.$$("[data-courier-cargo]").forEach((b) => b.onclick = () => this.takeCargo(b.dataset.courierCargo));
          return true;
        }
        if (!at || !r.cargo) {
          feedback.textContent = "Retire uma encomenda no dep\xF3sito antes de entregar.";
          return false;
        }
        if (at !== task.to || r.cargo !== task.item) {
          r.mistakes++;
          feedback.textContent = "Esta entrega n\xE3o corresponde ao pedido. Confira a carga e o destino; o dep\xF3sito aceita devolu\xE7\xF5es.";
          V.Save.save();
          return false;
        }
        r.delivered.push({ ...task });
        V.PixCollection.collect(task.to, "Entrega no bairro");
        V.PixCollection.collect("deliver", "Rota de entregas");
        r.cargo = null;
        V.Audio.sfx("correct");
        V.Save.save();
        if (r.delivered.length === r.tasks.length) this.finish();
        else this.courier();
        return true;
      },
      takeCargo(item) {
        const r = this.ensure().run;
        if (r?.game !== "courier" || !["book", "letter", "parcel"].includes(item) || r.player[0] !== 1 || r.player[1] !== 5) return false;
        r.cargo = item;
        V.PixCollection.collect(item, "Caixa do dep\xF3sito de entregas");
        V.Save.save();
        this.courier();
        return true;
      },
      paintCourier() {
        const canvas = V.$("#arcade-courier"), r = this.ensure().run;
        if (!canvas || r?.game !== "courier") return;
        const c = canvas.getContext("2d");
        c.fillStyle = "#a8b78c";
        c.fillRect(0, 0, 704, 448);
        for (let y2 = 0; y2 < 7; y2++) for (let x2 = 0; x2 < 11; x2++) {
          if (y2 === 1 || y2 === 5 || [1, 5, 9].includes(x2)) {
            c.fillStyle = "#d6c8a8";
            c.fillRect(x2 * 64 + 1, y2 * 64 + 1, 62, 62);
          }
          if (this.blocked(x2, y2)) {
            c.fillStyle = "#688460";
            c.beginPath();
            c.arc(x2 * 64 + 32, y2 * 64 + 28, 25, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = "#7c6850";
            c.fillRect(x2 * 64 + 28, y2 * 64 + 38, 8, 22);
          }
        }
        for (const [id, p] of Object.entries(this.stops)) {
          const x2 = p[0] * 64 + 32, y2 = p[1] * 64 + 32;
          c.fillStyle = id === "depot" ? "#936e4f" : "#456e64";
          c.fillRect(x2 - 30, y2 - 24, 60, 44);
          c.fillStyle = "#f5db9c";
          c.fillRect(x2 - 8, y2 - 10, 16, 30);
          c.fillStyle = "#234b40";
          c.fillRect(x2 - 46, y2 - 41, 92, 19);
          V.Engine.text(c, id, x2, y2 - 27, "#f9e8c1", 12, "center");
        }
        const [x, y] = r.player;
        V.Animations.draw(c, V.state.character, "walk", x * 64 + 32, y * 64 + 58, 62, V.Engine.time, this.courierDir === 1);
        if (r.cargo) {
          c.fillStyle = "#b08047";
          c.fillRect(x * 64 + 35, y * 64 + 28, 21, 19);
          c.strokeStyle = "#f1d6a0";
          c.strokeRect(x * 64 + 35, y * 64 + 28, 21, 19);
        }
      },
      portrait(ctx, record, x, y, size) {
        ctx.imageSmoothingEnabled = false;
        const portrait = V.campusContent.portraits.find((p) => p.name === record.name);
        if (portrait) {
          C.prop(ctx, "cultural-pack", portrait.index, x, y, size);
          return;
        }
        const fig = V.heritageContent.figures.find((f) => f.id === record.figure);
        if (fig) C.prop(ctx, "history", fig.index, x, y, size);
      },
      restoration() {
        const r = this.ensure().run;
        if (r?.game !== "restoration") return;
        const record = records.find((f) => f.id === r.deck[r.stage]);
        if (!record) return this.finish();
        const done = r.tiles.every((v, i) => v === i);
        V.UI.modal("Ateli\xEA de retratos", "RESTAURA\xC7\xC3O " + (r.stage + 1) + " / " + r.deck.length, `<div class="arcade-restoration"><div><div class="arcade-mosaic">${r.tiles.map((tile, i) => `<button data-mosaic="${i}" class="${tile === i ? "fixed" : ""}" aria-label="Fragmento na posi\xE7\xE3o ${i + 1}${tile === i ? ", encaixado" : ""}" ${done ? "disabled" : ""}><canvas data-mosaic-tile="${i}" width="144" height="144" aria-hidden="true"></canvas></button>`).join("")}</div><p id="mosaic-feedback" aria-live="polite">Toque em dois fragmentos para trocar suas posi\xE7\xF5es. Pe\xE7as encaixadas recebem uma borda verde.</p></div><aside><h3>${esc(record.name)}</h3><p>Recupere o retrato para abrir sua ficha de autoria e contexto. Esta \xE9 uma ilustra\xE7\xE3o educativa do jogo.</p><canvas id="mosaic-guide" width="180" height="180" aria-label="Refer\xEAncia do retrato" ${done ? "" : "hidden"}></canvas><button id="mosaic-preview" class="secondary">Consultar imagem de refer\xEAncia</button>${done ? `<div class="arcade-source"><strong>${record.year} \xB7 ${esc(record.title)}</strong><p>${esc(record.summary)}</p><a href="${esc(record.url)}" target="_blank" rel="noopener noreferrer">${esc(record.source)} \u2197</a><p lang="en">${esc(record.en)}</p>${this.keywords(record.en)}</div>` : ""}</aside></div>`, this.footer(done ? '<button id="mosaic-next" class="primary">Registrar restaura\xE7\xE3o e continuar</button>' : ""), true);
        this.mosaicSource = document.createElement("canvas");
        this.mosaicSource.width = 432;
        this.mosaicSource.height = 432;
        this.portrait(this.mosaicSource.getContext("2d"), record, 0, 0, 432);
        V.$$("[data-mosaic-tile]").forEach((canvas) => {
          const tile = r.tiles[+canvas.dataset.mosaicTile];
          canvas.getContext("2d").drawImage(this.mosaicSource, tile % 3 * 144, Math.floor(tile / 3) * 144, 144, 144, 0, 0, 144, 144);
        });
        this.portrait(V.$("#mosaic-guide").getContext("2d"), record, 0, 0, 180);
        V.$$("[data-mosaic]").forEach((b) => b.onclick = () => this.swapMosaic(+b.dataset.mosaic));
        V.$("#mosaic-preview").onclick = () => {
          V.$("#mosaic-guide").hidden = !V.$("#mosaic-guide").hidden;
        };
        if (V.$("#mosaic-next")) V.$("#mosaic-next").onclick = () => this.nextMosaic();
        this.bindPause();
      },
      swapMosaic(index) {
        const r = this.ensure().run;
        if (r?.game !== "restoration" || index < 0 || index > 8 || r.tiles.every((v, i) => v === i)) return false;
        if (this.selected === null) {
          this.selected = index;
          V.$$("[data-mosaic]").forEach((b) => b.classList.toggle("selected", +b.dataset.mosaic === index));
          return true;
        }
        if (index === this.selected) {
          this.selected = null;
          V.$$("[data-mosaic]").forEach((b) => b.classList.remove("selected"));
          return false;
        }
        [r.tiles[index], r.tiles[this.selected]] = [r.tiles[this.selected], r.tiles[index]];
        r.moves++;
        this.selected = null;
        V.Save.save();
        this.restoration();
        return true;
      },
      nextMosaic() {
        const r = this.ensure().run;
        if (r?.game !== "restoration" || !r.tiles.every((v, i) => v === i)) return false;
        r.restored.push(r.deck[r.stage]);
        r.stage++;
        r.tiles = this.shuffleTiles(this.ensure().serial + r.stage);
        V.PixCollection.collect("restore", "Ateli\xEA de retratos");
        V.PixCollection.collect("authorship", "Ficha de autoria de um retrato");
        V.Save.save();
        if (r.stage >= r.deck.length) this.finish();
        else this.restoration();
        return true;
      },
      timeline() {
        const r = this.ensure().run;
        if (r?.game !== "timeline") return;
        const selected = records[r.selected || 0], seen = r.inspected.includes(selected.id);
        V.UI.modal("Oficina do tempo", "CONFERIR FONTES \xB7 REPARAR DATAS \xB7 ORDENAR", `<p>As datas de quatro fichas foram alteradas. Abra cada documento, ajuste o ano e organize as fichas da mais antiga para a mais recente. Use arrastar ou as setas de cada ficha.</p><div class="arcade-timeline">${r.order.map((idx, pos) => {
          const f = records[idx];
          return `<article class="timeline-event ${idx === r.selected ? "selected" : ""}" data-timeline-position="${pos}" draggable="true"><small>0${pos + 1} \xB7 ${r.inspected.includes(f.id) ? "\u2713 Fonte conferida" : "Documento fechado"}</small><h3>${esc(f.title)}</h3><p>${esc(f.name)}</p><div class="timeline-date"><button data-year-change="${idx}:-10" aria-label="Diminuir dez anos">\u221210</button><button data-year-change="${idx}:-1" aria-label="Diminuir um ano">\u2212</button><strong>${r.dates[idx]}</strong><button data-year-change="${idx}:1" aria-label="Aumentar um ano">+</button><button data-year-change="${idx}:10" aria-label="Aumentar dez anos">+10</button></div><div class="row"><button data-timeline-open="${idx}" class="secondary">Abrir documento</button><button data-timeline-shift="${pos}:-1" class="quiet" ${pos === 0 ? "disabled" : ""} aria-label="Mover para antes">\u2190</button><button data-timeline-shift="${pos}:1" class="quiet" ${pos === 3 ? "disabled" : ""} aria-label="Mover para depois">\u2192</button></div></article>`;
        }).join("")}</div><article class="arcade-source"><small>MESA DE INVESTIGA\xC7\xC3O</small><h3>${esc(selected.name)}</h3>${seen ? `<strong>${selected.year} \xB7 ${esc(selected.title)}</strong><p>${esc(selected.summary)}</p><a href="${esc(selected.url)}" target="_blank" rel="noopener noreferrer">Consultar ${esc(selected.source)} \u2197</a>` : "<p>Toque em Abrir documento para examinar a fonte desta ficha.</p>"}</article><p id="timeline-feedback" aria-live="polite"></p>`, this.footer('<button id="timeline-check" class="primary">Conferir exposi\xE7\xE3o</button>'), true);
        V.$$("[data-timeline-open]").forEach((b) => b.onclick = () => {
          const idx = +b.dataset.timelineOpen;
          r.selected = idx;
          if (!r.inspected.includes(records[idx].id)) r.inspected.push(records[idx].id);
          V.PixCollection.collect("date", "Documento da oficina do tempo");
          V.PixCollection.collect("source", "Oficina do tempo \xB7 consulta de fonte");
          V.Save.save();
          this.timeline();
        });
        V.$$("[data-year-change]").forEach((b) => b.onclick = () => {
          const [idx, delta] = b.dataset.yearChange.split(":").map(Number);
          this.adjustDate(idx, delta);
        });
        V.$$("[data-timeline-shift]").forEach((b) => b.onclick = () => {
          const [pos, delta] = b.dataset.timelineShift.split(":").map(Number);
          this.moveTimeline(pos, pos + delta);
        });
        let dragged = null;
        V.$$("[data-timeline-position]").forEach((el) => {
          el.ondragstart = (e) => {
            dragged = +el.dataset.timelinePosition;
            e.dataTransfer.setData("text/plain", String(dragged));
          };
          el.ondragover = (e) => e.preventDefault();
          el.ondrop = (e) => {
            e.preventDefault();
            if (dragged !== null) this.moveTimeline(dragged, +el.dataset.timelinePosition);
          };
        });
        V.$("#timeline-check").onclick = () => this.checkTimeline();
        this.bindPause();
      },
      adjustDate(idx, delta) {
        const r = this.ensure().run;
        if (r?.game !== "timeline" || !records[idx] || ![-10, -1, 1, 10].includes(delta)) return false;
        r.dates[idx] = V.clamp(r.dates[idx] + delta, 1800, 2026);
        r.moves++;
        V.Save.save();
        this.timeline();
        return true;
      },
      moveTimeline(from, to) {
        const r = this.ensure().run;
        if (r?.game !== "timeline" || from < 0 || from > 3 || to < 0 || to > 3 || from === to) return false;
        const [value] = r.order.splice(from, 1);
        r.order.splice(to, 0, value);
        r.moves++;
        V.Save.save();
        this.timeline();
        return true;
      },
      checkTimeline() {
        const r = this.ensure().run;
        if (r?.game !== "timeline") return false;
        const feedback = V.$("#timeline-feedback");
        if (r.inspected.length < 4) {
          feedback.textContent = "Abra os quatro documentos antes de registrar a exposi\xE7\xE3o.";
          return false;
        }
        const wrong = records.findIndex((f, i) => r.dates[i] !== f.year);
        if (wrong >= 0) {
          r.mistakes++;
          feedback.textContent = "A data da ficha \u201C" + records[wrong].title + "\u201D ainda difere da fonte. Abra o documento e ajuste o ano.";
          V.Save.save();
          return false;
        }
        if (r.order.some((idx, i) => i && records[r.order[i - 1]].year > records[idx].year)) {
          r.mistakes++;
          feedback.textContent = "As fontes est\xE3o conferidas. Agora mova as fichas para a ordem da mais antiga \xE0 mais recente.";
          V.Save.save();
          return false;
        }
        this.finish();
        return true;
      },
      validFinish(r) {
        return r.game === "furniture" ? r.cleared?.length === 4 : r.game === "courier" ? r.delivered?.length === r.tasks?.length : r.game === "restoration" ? r.restored?.length === r.deck?.length : r.game === "timeline" ? r.inspected?.length === 4 && r.dates.every((y, i) => y === records[i].year) && r.order.every((idx, i) => !i || records[r.order[i - 1]].year <= records[idx].year) : false;
      },
      finish() {
        const a = this.ensure(), r = a.run;
        if (!r || r.finished || !this.validFinish(r)) return false;
        r.finished = true;
        const first = !a.completed.some((c) => c.game === r.game), coins = first ? Math.max(30, 50 - Math.min(20, r.mistakes * 3)) : 0, game = games.find((g) => g.id === r.game);
        if (first) {
          L.award("arcade-complete-" + r.game, coins);
          P.reward("arcade-complete-" + r.game, 45);
        }
        a.completed.push({ id: r.id, game: r.game, coins, moves: r.moves });
        a.completed = a.completed.slice(-200);
        a.run = null;
        L.achieve(game.subject === "history" ? "city-history" : "city-english");
        V.PixCollection.collect(game.subject === "history" ? "history" : "order", "Conclus\xE3o \xB7 " + game.title);
        V.Save.save();
        L.hud();
        V.Audio.sfx("victory");
        V.UI.modal("Miss\xE3o de jogo conclu\xEDda", game.title, `<div class="arcade-result"><canvas data-activity-preview="dance" width="160" height="160" aria-hidden="true"></canvas><strong>+${coins} moedas</strong><span>+${first ? 45 : 0} de experi\xEAncia \xB7 ${r.moves} movimentos</span><p>${game.subject === "history" ? "Pe\xE7as restauradas e fontes conferidas no caderno da comunidade." : "Pedidos conclu\xEDdos com observa\xE7\xE3o, vocabul\xE1rio e explora\xE7\xE3o."}</p><small>Carteira: ${L.ensure().coins} moedas</small></div>`, '<button id="arcade-more" class="primary">Escolher outro jogo</button><button id="arcade-close" class="secondary">Voltar \xE0 cidade</button>');
        V.$("#arcade-more").onclick = () => this.menu();
        V.$("#arcade-close").onclick = () => V.UI.close();
        return true;
      },
      paint() {
        if (V.Game.screen !== "game" || !V.modal || !V.state?.adventure?.arcade) return;
        if (V.$("#arcade-courier")) this.paintCourier();
      }
    };
    const classicGames = L.games.bind(L);
    L.games = () => Arcade.menu();
    V.Game.practice = () => Arcade.menu();
    V.Hooks.around(V.Game, "render", "learning-arcade:render:1", (render) => function(ctx) {
      render(ctx);
      Arcade.paint();
    });
  })();
});
