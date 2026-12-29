/* Registered module: challenge-rules */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("challenge-rules", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  /* New rounds for the classic challenges. Everything random comes from the seed kept in
     the run, so a saved game always reopens with the same orders, boards and rooms. */
  (function challengeRules() {
    "use strict";
    const V = window.V, P = V.Playground, D = V.PlaygroundData, C = P.controllers, clamp = V.clamp;
    const R = V.ChallengeRules = {};
    function seeded(text) {
      let h = 2166136261;
      for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      return () => {
        h = Math.imul(h ^ h >>> 15, 2246822507) + 1831565813 | 0;
        return ((h ^ h >>> 13) >>> 0) / 4294967296;
      };
    }
    const shuffle = (list, next) => {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const seedOf = (r) => r.seed ??= Math.floor(Math.random() * 1e9);
    R.seeded = seeded;
    R.shuffle = shuffle;
    // Answer buttons share the tray that used to exist only for the parcels.
    function choices(r, key, options, pick) {
      const host = V.$("#pg-cargo");
      if (!host) return;
      host.hidden = !key;
      if (!key) {
        if (host.childElementCount) host.replaceChildren();
        delete host.dataset.key;
        return;
      }
      if (host.dataset.key === key) return;
      host.dataset.key = key;
      host.replaceChildren(...options.map((text, i) => {
        const b = P.button("pg-choice-" + i, text, () => {
          pick(text, i);
          P.hud();
          P.save();
        });
        b.lang = "en";
        return b;
      }));
    }
    const digit = (k, r) => {
      const buttons = V.$$("#pg-cargo:not([hidden]) button");
      if (!/^[1-4]$/.test(k) || !buttons[+k - 1]) return false;
      buttons[+k - 1].click();
      return true;
    };
    function bonus(r, points, text) {
      r.score += points;
      P.fx.push({ text: "+" + points, t: 0.9, color: "#9ff0cf" });
      r.feedback = text;
    }

    // ---- Corrida: a word that was missed comes back two gates later ------------------
    const runnerModel = C.runner.model.bind(C.runner);
    C.runner.model = function(r) {
      const m = runnerModel(r), d = r.data;
      if (r.training) return m;
      const q = V.ChallengeVocabulary.word(r);
      m.request = "Encontre: " + q.pt;
      m.support = V.ChallengeVocabulary.topics[Math.min(5, Math.floor(d.round / 4))].name.toLowerCase() + " · portal " + Math.min(24, d.round + 1) + " de 24 · " + (d.correctChoices || 0) + " certos";
      m.hint = "Corra pela placa certa. Salte as caixas.";
      return m;
    };
    const runnerUpdate = C.runner.update.bind(C.runner);
    C.runner.update = function(r, dt) {
      const d = r.data, wrong = d.wrongChoices || 0, missed = !r.training && r.wordDeck?.[d.round];
      runnerUpdate(r, dt);
      if (r.training || r.finished || !missed || (r.data.wrongChoices || 0) === wrong || missed.retry) return;
      const at = d.round + 1;
      if (at >= 24 || at % 4 === 0) return;
      r.wordDeck[at] = { ...missed, retry: true };
      r.feedback = missed.pt + " = " + missed.en + ". Ela volta daqui a pouco!";
    };

    // ---- Rota da Livraria: five new orders every time, with a speed bonus -------------
    const items = ["book", "letter", "parcel", "map", "newspaper", "photograph"], itemPt = { book: "livro", letter: "carta", parcel: "pacote", map: "mapa", newspaper: "jornal", photograph: "fotografia" };
    const placePt = { school: "escola", museum: "museu", garden: "jardim", community: "centro comunitário" }, first = D.deliveries.slice();
    function orders(r) {
      if (r.training) return D.deliveries = first;
      if (!Array.isArray(r.orders) || r.orders.length !== 5) {
        const next = seeded("orders" + seedOf(r)), places = Object.keys(placePt), route = shuffle(places, next);
        route.push(shuffle(places.filter((p) => p !== route[3]), next)[0]);
        const goods = shuffle(items, next);
        r.orders = route.map((to, i) => {
          const item = goods[i], others = shuffle(items.filter((x) => x !== item), next).slice(0, 2);
          return { item, to, options: shuffle([item, ...others], next), pt: "Leve " + itemPt[item] + " até " + placePt[to] + "." };
        });
      }
      return D.deliveries = r.orders;
    }
    const courier = C.courier, courierBase = Object.fromEntries(["model", "action", "update", "hint", "draw", "pointer"].map((k) => [k, courier[k].bind(courier)]));
    for (const name of ["update", "hint", "pointer"]) courier[name] = (r, ...args) => {
      orders(r);
      return courierBase[name](r, ...args);
    };
    courier.draw = (c, r) => {
      orders(r);
      courierBase.draw(c, r);
    };
    courier.update = function(r, dt) {
      orders(r);
      if (!r.calm && !r.training) r.data.express = Math.max(0, (r.data.express ?? 1) - dt / 34);
      courierBase.update(r, dt);
    };
    courier.model = function(r) {
      const list = orders(r), d = r.data, t = list[d.stage % list.length], m = courierBase.model(r);
      m.request = "Take the " + t.item + " to the " + D.places[t.to].name + ".";
      m.support = t.pt + (r.calm || r.training ? "" : " · rapidez +" + Math.round(80 * (d.express ?? 1)));
      m.hint = d.cargo ? "Toque no prédio certo ou caminhe até ele." : "Comece pela Library: é lá que ficam as encomendas.";
      m.action = m.disabled ? "Chegue mais perto" : m.action.replace("Change package", "Trocar encomenda").replace("Pick up package", "Retirar encomenda").replace("Deliver package", "Entregar");
      return m;
    };
    courier.hud = function(r) {
      const t = orders(r)[r.data.stage % D.deliveries.length], options = r.training ? ["book", "letter", "parcel"] : t.options;
      choices(r, r.data.cargoOpen ? "cargo" + r.data.stage : "", options, (word) => P.action("cargo", word));
    };
    courier.action = function(r, name, arg) {
      const t = orders(r)[r.data.stage % D.deliveries.length], d = r.data;
      if (name === "cargo" && !["book", "letter", "parcel"].includes(arg)) {
        if (!d.cargoOpen || !items.includes(arg)) return;
        d.cargo = arg;
        d.cargoOpen = false;
        r.moves++;
        P.feedback("Na mochila: " + arg + ". Encontre: " + D.places[t.to].name + ".");
        return;
      }
      const stage = d.stage, express = d.express ?? 1;
      const out = courierBase.action(r, name, arg);
      if (d.stage > stage && !r.training) {
        const points = r.calm ? 0 : Math.round(80 * express);
        if (points) bonus(r, points, "✓ Entregue! Rapidez: +" + points + " pontos.");
        d.express = 1;
      }
      return out;
    };
    courier.key = (r, k) => digit(k, r);

    // ---- Jardim: each harvest is a written order in English --------------------------
    const crops = [["pineapple", "abacaxi"], ["watermelon", "melancia"], ["lemon", "limão"], ["grapes", "uvas"], ["orange", "laranja"], ["papaya", "mamão"], ["avocado", "abacate"], ["peach", "pêssego"], ["mango", "manga"], ["banana", "banana"], ["guava", "goiaba"], ["passion fruit", "maracujá"]], cropPt = Object.fromEntries(crops);
    R.gardenSites = { seeds: { x: 1, y: 5, label: "Seed Cart", name: "seeds" }, water: { x: 11, y: 5, label: "Water Fountain", name: "water" }, botica: { x: 11, y: 1, label: "Herb House", name: "herb house" } };
    R.gardenOrder = (r) => shuffle(crops.map((x) => x[0]), seeded("crops" + seedOf(r) + ":" + (r.data.cycle || 0) + ":" + (r.arcade?.leg || 0))).slice(0, 3);
    R.gardenNext = function(r) {
      const d = r.data, list = d.beds.slice(0, r.training ? 1 : 3), find = (s) => list.findIndex((b) => b.status === s);
      const ready = find("ready"), dry = find("planted"), empty = find("empty");
      if (ready >= 0) return "bed" + ready;
      if (dry >= 0) return d.water ? "bed" + dry : "water";
      if (empty >= 0) return d.seeds ? "bed" + empty : "seeds";
      if (d.harvest) return find("growing") >= 0 ? null : "botica";
      return null;
    };
    const garden = C.garden, gardenBase = Object.fromEntries(["model", "action"].map((k) => [k, garden[k].bind(garden)]));
    const nearBed = (r) => {
      const p = r.data.player, near = [[3, 2], [7, 3], [9, 4]].map(([x, y], i) => ({ i, dist: Math.hypot(p.x - x, p.y - y) })).sort((a, b) => a.dist - b.dist)[0];
      return near.dist < 1.35 ? near.i : -1;
    };
    garden.model = function(r) {
      const m = gardenBase.model(r), d = r.data;
      m.action = m.action.replace("Move closer", "Chegue mais perto").replace("Collect seeds", "Pegar sementes").replace("Fill watering can", "Encher regador").replace("Deliver harvest", "Entregar colheita").replace("Clear weeds", "Limpar o mato").replace("Harvest", "Colher").replace("Plant", "Plantar").replace("Water", "Regar").replace("Growing…", "Crescendo…").replace("Bed complete", "Canteiro pronto");
      if (r.training) return m;
      const order = R.gardenOrder(r);
      m.request = "Plant " + order.map((x, i) => x + " in bed " + (i + 1)).join(", ").replace(/, ([^,]*)$/, " and $1") + ".";
      m.support = order.map((x) => x + " = " + cropPt[x]).join(" · ");
      m.hint = ["Primeira colheita", "Semana seca: cada canteiro pede duas regas", "O mato cresceu: limpe antes de colher", "Mutirão: duas regas e limpeza"][d.cycle] + " · sementes " + d.seeds + " · água " + d.water + " · cesta " + d.harvest;
      return m;
    };
    garden.hud = function(r) {
      const d = r.data, i = d.choosing;
      if (Number.isInteger(i) && (nearBed(r) !== i || d.beds[i].status !== "empty")) d.choosing = null;
      const open = Number.isInteger(d.choosing), order = open ? R.gardenOrder(r) : [];
      choices(r, open ? "crop" + d.cycle + d.choosing : "", order.slice().sort(), (word) => P.action("crop", word));
    };
    garden.action = function(r, name, arg) {
      const d = r.data, bed = nearBed(r);
      if (name === "crop") {
        const i = d.choosing;
        if (!Number.isInteger(i) || bed !== i || d.beds[i].status !== "empty") return;
        const order = R.gardenOrder(r);
        if (order[i] !== arg) return P.feedback("Releia o pedido: qual fruta vai no canteiro " + (i + 1) + "?", true);
        d.choosing = null;
        gardenBase.action(r, "use");
        d.beds[i].crop = arg;
        P.hit(40);
        P.feedback("✓ " + arg + " plantado. Agora leve água.");
        return;
      }
      if (name === "use" && !r.training && bed >= 0 && d.beds[bed].status === "empty" && d.seeds) {
        d.choosing = bed;
        r.feedback = "Bed " + (bed + 1) + ": qual semente o pedido diz?";
        return;
      }
      const status = bed >= 0 && d.beds[bed].status, crop = bed >= 0 && d.beds[bed].crop, harvest = d.harvest, out = gardenBase.action(r, name, arg);
      if (d.harvest > harvest && status === "ready") (d.basket ||= []).push(crop || "mango");
      if (!d.harvest) d.basket = [];
      return out;
    };
    garden.key = (r, k) => digit(k, r);

    // ---- Casa em Movimento: eight rooms drawn from a larger collection ---------------
    const at = { "next to": "ao lado de", under: "embaixo de", on: "em cima de", behind: "atrás de", above: "acima de, sem encostar", "in front of": "na frente de", between: "entre", "to the left of": "à esquerda de", "to the right of": "à direita de" };
    const pt = { plant: "planta", bed: "cama", book: "livro", picture: "quadro", chair: "cadeira", lamp: "luminária", clock: "relógio", bookcase: "estante", rug: "tapete", basket: "cesto", table: "mesa", sofa: "sofá", window: "janela", sofas: "sofás", tables: "mesas" };
    const base = D.roomRounds.slice(0, 8), room = (item, relation, ref, place, goals, other) => ({ item, name: item, pt: pt[item], relation, meaning: at[relation], ref, refPt: pt[ref], at: place, goals, start: [0, 3], prop: null, ...other ? { other } : {} });
    const levels = [
      [room("plant", "next to", "sofa", [3, 2], [[2, 2], [4, 2]]), room("lamp", "next to", "bed", [3, 1], [[2, 1], [4, 1]]), room("chair", "next to", "table", [3, 2], [[2, 2], [4, 2]])],
      [room("book", "on", "table", [3, 2], [[3, 2]]), room("book", "on", "bed", [2, 2], [[2, 2]]), room("bed", "under", "window", [4, 0], [[4, 1]]), room("table", "under", "window", [2, 0], [[2, 1]])],
      [room("lamp", "to the right of", "sofa", [2, 2], [[3, 2], [4, 2], [5, 2]]), room("chair", "to the left of", "table", [3, 2], [[2, 2], [1, 2], [0, 2]]), room("plant", "to the left of", "bed", [4, 1], [[3, 1], [2, 1], [1, 1], [0, 1]])],
      [room("chair", "in front of", "table", [3, 1], [[3, 2], [3, 3]]), room("rug", "in front of", "sofa", [2, 1], [[2, 2], [2, 3]])],
      [room("plant", "behind", "sofa", [3, 2], [[3, 1], [3, 0]]), room("bookcase", "behind", "table", [2, 2], [[2, 1], [2, 0]]), room("lamp", "behind", "sofa", [4, 3], [[4, 2], [4, 1], [4, 0]])],
      [room("picture", "above", "table", [3, 2], [[3, 1], [3, 0]]), room("clock", "above", "sofa", [2, 2], [[2, 1], [2, 0]]), room("picture", "above", "bed", [4, 2], [[4, 1], [4, 0]])],
      [room("plant", "between", "sofas", [2, 2], [[3, 2]], [4, 2]), room("basket", "between", "tables", [1, 1], [[2, 1]], [3, 1]), room("lamp", "between", "sofas", [3, 1], [[4, 1]], [5, 1])],
      [room("basket", "to the right of", "bed", [1, 2], [[2, 2], [3, 2], [4, 2], [5, 2]]), room("chair", "behind", "table", [4, 2], [[4, 1], [4, 0]]), room("plant", "in front of", "bed", [3, 1], [[3, 2], [3, 3]])]
    ];
    function rooms(r) {
      if (r.training) return D.roomRounds = base;
      if (!Array.isArray(r.roomDeck) || r.roomDeck.length !== 8) {
        const next = seeded("rooms" + seedOf(r));
        r.roomDeck = levels.map((list) => Math.floor(next() * list.length));
      }
      if (r.roomCache?.key !== r.roomDeck.join()) Object.defineProperty(r, "roomCache", { value: { key: r.roomDeck.join(), list: levels.map((list, i) => list[r.roomDeck[i] % list.length]) }, configurable: true, writable: true, enumerable: false });
      return D.roomRounds = r.roomCache.list;
    }
    for (const name of ["model", "action", "place", "pointer", "hint", "spot", "draw"]) {
      const run = C.room[name].bind(C.room);
      C.room[name] = function(...args) {
        rooms(name === "draw" ? args[1] : args[0]);
        return run(...args);
      };
    }
    const roomModel = C.room.model;
    C.room.model = function(r) {
      const m = roomModel(r), s = D.roomRounds[r.data.round % 8];
      m.request = "Put the " + s.name + " " + s.relation + " the " + s.ref + ".";
      m.support = s.name + " = " + s.pt + " · " + s.relation + " = " + s.meaning + " · " + s.ref + " = " + s.refPt;
      return m;
    };

    // ---- Palco do Ritmo: every hit now plays the melody of its arrangement -----------
    const scales = [[60, 62, 64, 67, 69, 72], [57, 60, 62, 64, 67, 69], [62, 64, 66, 69, 71, 74], [55, 58, 60, 62, 65, 67], [60, 63, 65, 67, 70, 72], [64, 66, 68, 71, 73, 76]];
    const rhythmModel = C.rhythm.model.bind(C.rhythm);
    C.rhythm.model = function(r) {
      const m = rhythmModel(r), d = r.data;
      if (!r.training) {
        m.request = m.request.replace(/^Arranjo \d\/\d · /, "");
        m.support = d.hit + " no tempo · " + (d.perfect || 0) + " perfeitos";
        m.hint = r.calm ? "Modo tranquilo: a nota espera por você." : "Toque quando a nota chegar à linha.";
      }
      return m;
    };
    const rhythmAction = C.rhythm.action.bind(C.rhythm), rhythmUpdate = C.rhythm.update.bind(C.rhythm);
    C.rhythm.action = function(r, name, n) {
      const hits = r.data.hit, out = rhythmAction(r, name, n);
      if (r.data.hit > hits) {
        const stage = Math.min(5, Math.floor(Math.max(0, r.data.resolved - 1) / 8)), scale = scales[stage], step = (r.data.resolved * 2 + n) % scale.length;
        V.Audio.note(scale[step], 0.42, "triangle", 0.5);
        V.Audio.note(scale[(step + 2) % scale.length] - 12, 0.5, "sine", 0.24);
      }
      return out;
    };
    C.rhythm.update = function(r, dt) {
      const before = r.data.time;
      rhythmUpdate(r, dt);
      if (r.training || V.settings.muted || r.data.time === before) return;
      const beat = Math.floor(r.data.time / 1);
      if (beat !== Math.floor(before / 1)) V.Audio.note(scales[Math.min(5, Math.floor(r.data.resolved / 8))][beat % 2 ? 3 : 0] - 24, 0.6, "triangle", 0.42);
    };

    // ---- Pontes: a new solvable board in every stage ----------------------------------
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]], toward = (a, b) => dirs.findIndex(([x, y]) => b[0] - a[0] === x && b[1] - a[1] === y), ports = (q) => q.base.map((n) => (n + q.rot) % 4);
    function walk(next, least, most) {
      for (let tries = 0; tries < 400; tries++) {
        const path = [[0, 2]], seen = new Set(["0,2"]);
        while (path.length < most) {
          const [x, y] = path.at(-1);
          if (x === 4 && y === 2 && path.length >= least) return path;
          const free = dirs.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && a < 5 && b >= 0 && b < 5 && !seen.has(a + "," + b) && !(a === 4 && b === 2 && path.length + 1 < least));
          if (!free.length) break;
          const step = free[Math.floor(next() * free.length)];
          path.push(step);
          seen.add(step.join());
        }
        const end = path.at(-1);
        if (end[0] === 4 && end[1] === 2 && path.length >= least) return path;
      }
      return [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]];
    }
    R.bridgeBoard = function(stage, seed) {
      const next = seeded("bridge" + seed + ":" + stage), path = walk(next, [5, 7, 7, 9, 11, 13][stage] || 7, [7, 9, 11, 13, 15, 17][stage] || 11);
      const cells = Array.from({ length: 25 }, () => ({ base: next() < 0.45 ? [0, 2] : [0, 1], rot: Math.floor(next() * 4) })), solution = [];
      let par = 0;
      path.forEach((p, i) => {
        const before = path[i - 1] || [-1, 2], after = path[i + 1] || [5, 2], base2 = [toward(p, before), toward(p, after)], line = (base2[0] + 2) % 4 === base2[1];
        const off = i % 3 === stage % 3 && i ? 0 : line ? 1 : 1 + Math.floor(next() * 3);
        cells[p[1] * 5 + p[0]] = { base: base2, rot: off };
        par += off ? line ? 1 : 4 - off : 0;
        solution.push(p[1] * 5 + p[0]);
      });
      return { cells, cursor: [0, 2], solution, par: Math.max(1, par), turns: 0, crossing: null, hint: null, history: [] };
    };
    const bridges = C.bridges, bridgeBase = Object.fromEntries(["action", "update", "model"].map((k) => [k, bridges[k].bind(bridges)]));
    function board(r) {
      const d = r.data, key = d.stage + ":" + seedOf(r) + ":" + (r.arcade?.leg || 0);
      if (r.training || r.finished || d.board === key || d.crossing || d.stage > 5) return;
      Object.assign(d, R.bridgeBoard(d.stage, seedOf(r) + ":" + (r.arcade?.leg || 0)), { board: key });
    }
    bridges.action = function(r, name, arg) {
      board(r);
      const d = r.data;
      if (name === "reset" && !r.training) {
        if (d.crossing) return;
        d.board = null;
        board(r);
        P.feedback("Passarela no ponto de partida.");
        return;
      }
      if (name === "rotate" && !d.crossing) {
        d.turns = (d.turns || 0) + 1;
        if (d.hint === d.cursor[1] * 5 + d.cursor[0]) d.hint = null;
      }
      if (name === "undo" && d.history?.length) d.turns = Math.max(0, (d.turns || 0) - 1);
      return bridgeBase.action(r, name, arg);
    };
    bridges.update = function(r, dt) {
      board(r);
      const d = r.data, stage = d.stage, turns = d.turns, par = d.par;
      bridgeBase.update(r, dt);
      if (!r.training && d.stage > stage) {
        if (turns <= par + 2) bonus(r, 120, "✓ Travessia certeira: +120 pontos.");
        // The engine lays its own fixed board after the stage changes: put ours back.
        d.board = null;
        board(r);
      }
    };
    bridges.model = function(r) {
      board(r);
      const m = bridgeBase.model(r), d = r.data;
      if (!r.training) m.support = "Giros " + (d.turns || 0) + " · travessia certeira com até " + (d.par + 2);
      return m;
    };
    const bridgeHint = bridges.hint.bind(bridges);
    bridges.hint = function(r) {
      const d = r.data;
      if (r.training || !d.solution) return bridgeHint(r);
      const wrong = d.solution.find((index, i) => {
        const p = [index % 5, Math.floor(index / 5)], q = (n, fallback) => n === void 0 ? fallback : [n % 5, Math.floor(n / 5)];
        return ports(d.cells[index]).sort().join() !== [toward(p, q(d.solution[i - 1], [-1, 2])), toward(p, q(d.solution[i + 1], [5, 2]))].sort().join();
      });
      d.hint = wrong ?? null;
      if (wrong !== void 0) d.cursor = [wrong % 5, Math.floor(wrong / 5)];
      P.feedback(wrong === void 0 ? "O caminho está pronto. Atravesse!" : "Gire a peça marcada até ela encontrar as vizinhas.");
    };
    const bridgeDraw = bridges.draw;
    bridges.draw = function(c, r) {
      board(r);
      bridgeDraw.call(bridges, c, r);
    };

    // ---- Mensageiro: crossing a stage unseen is worth more ----------------------------
    const memory = C.memory, memoryAction = memory.action.bind(memory), memoryUpdate = memory.update.bind(memory), memoryModel = memory.model.bind(memory);
    memory.update = function(r, dt) {
      const d = r.data;
      memoryUpdate(r, dt);
      if ((d.alert || 0) > 0.12) d.noticed = true;
    };
    memory.action = function(r, name, arg) {
      const d = r.data, stage = d.stage, noticed = d.noticed, out = memoryAction(r, name, arg);
      if (!r.training && name === "use" && (r.data !== d || r.finished) && !noticed) bonus(r, 150, "✓ Fase " + (stage + 1) + " sem ser visto: +150 pontos!");
      return out;
    };
    memory.model = function(r) {
      const m = memoryModel(r), d = r.data, t = d.tasks[Math.min(d.done, d.tasks.length - 1)], where = { library: "library", museum: "museum", square: "town square" }[t.to];
      m.request = d.carried ? "Take the " + t.item + " to the " + where + "." : "Find the " + t.item + ".";
      m.support = d.carried ? "Leve " + ({ book: "o livro", letter: "a carta", photo: "a foto", record: "o disco" }[t.item]) + " até " + { library: "a biblioteca", museum: "o museu", square: "a praça" }[t.to] + "." : "Encontre " + { book: "o livro", letter: "a carta", photo: "a foto", record: "o disco" }[t.item] + ".";
      if (!r.training) m.support += d.noticed ? " · visto" : " · invisível: +150 no fim da fase";
      m.action = m.disabled ? "Chegue mais perto" : d.carried ? "Entregar · E" : "Pegar · E";
      m.hint = "Fique fora da luz das lanternas. As cercas vivas escondem você.";
      return m;
    };

    // ---- Museu Vivo: the shortest solution is known, so the goal is real --------------
    const best = [8, 13, 14, 20, 23, 25], museum = C.museum, museumAction = museum.action.bind(museum), museumModel = museum.model.bind(museum);
    R.museumBest = best;
    museum.model = function(r) {
      const m = museumModel(r), d = r.data;
      if (r.training) return m;
      m.request = "Leve cada vitrine até o seu tapete";
      m.support = "Passos " + d.moves + " · rota de curador: até " + Math.ceil(best[d.stage] * 1.35);
      m.hint = "Só dá para empurrar. Desfaça com Z sempre que quiser.";
      return m;
    };
    museum.action = function(r, name, arg) {
      const d = r.data, stage = d.stage, out = museumAction(r, name, arg);
      if (!r.training && d.solved && d.moves <= Math.ceil(best[stage] * 1.35) && !d.praised) {
        d.praised = true;
        bonus(r, 150, "✓ Rota de curador em " + d.moves + " passos: +150 pontos!");
      }
      return out;
    };

    // ---- Rádio: tuning opens the microphone; the message still has to make sense ------
    const lines = [
      [["Good ___, neighbors!", "morning", ["window", "river"], "Bom dia, vizinhos!"], ["Welcome to our ___ station.", "radio", ["garden", "chair"], "Bem-vindos à nossa estação de rádio."], ["Can you ___ me?", "hear", ["cook", "paint"], "Você consegue me ouvir?"]],
      [["The library ___ at nine.", "opens", ["eats", "sings"], "A biblioteca abre às nove."], ["Bring a ___ to read.", "book", ["spoon", "boat"], "Traga um livro para ler."], ["The market is ___ the square.", "next to", ["yesterday", "hungry"], "O mercado fica ao lado da praça."]],
      [["Tonight we will play ___.", "music", ["water", "bread"], "Hoje à noite vamos tocar música."], ["Everyone can ___ and dance.", "sing", ["rain", "close"], "Todos podem cantar e dançar."], ["The concert starts at ___.", "seven", ["blue", "slowly"], "O show começa às sete."]],
      [["It is going to ___ tomorrow.", "rain", ["read", "write"], "Vai chover amanhã."], ["Please take an ___.", "umbrella", ["elephant", "answer"], "Leve um guarda-chuva, por favor."], ["Stay ___ if you see lightning.", "inside", ["delicious", "early"], "Fique em casa se vir relâmpagos."]],
      [["Listen to different ___.", "voices", ["shoes", "clouds"], "Escute vozes diferentes."], ["She ___ this story in 1960.", "wrote", ["writes", "writing"], "Ela escreveu esta história em 1960."], ["Our grandparents ___ here.", "lived", ["live", "living"], "Nossos avós moravam aqui."]],
      [["Check the ___ before you share.", "source", ["pillow", "engine"], "Confira a fonte antes de compartilhar."], ["We ___ stories to remember.", "tell", ["told", "telling"], "Contamos histórias para lembrar."], ["Together we are ___ than alone.", "stronger", ["strong", "strongest"], "Juntos somos mais fortes do que sozinhos."]]
    ];
    const radio = C.radio, radioBase = Object.fromEntries(["action", "key", "model", "update", "pointer"].map((k) => [k, radio[k].bind(radio)]));
    R.radioLine = function(r) {
      const d = r.data, list = lines[clamp(d.stage, 0, 5)], next = seeded("radio" + seedOf(r) + ":" + d.stage), deck = shuffle(list, next), [text, answer, wrong, meaning] = deck[d.transmitted % deck.length];
      return { text, answer, meaning, options: shuffle([answer, ...wrong], seeded(text + seedOf(r))) };
    };
    radio.model = function(r) {
      const m = radioBase.model(r), d = r.data;
      if (d.onAir && !r.training) {
        const q = R.radioLine(r);
        m.request = q.text;
        m.support = q.meaning;
        m.action = "Complete a mensagem";
        m.disabled = true;
        m.hint = "Escolha a palavra que completa o recado.";
      } else if (!r.training) {
        m.request = "Sintonize os três canais na marca dourada";
        m.support = "Transmissão " + (d.stage + 1) + "/6 · recado " + Math.min(d.transmitted + 1, d.waves.length) + "/" + d.waves.length + " · bateria " + Math.floor(d.energy) + "%";
        m.action = m.disabled ? m.action : "Entrar no ar · E";
        m.hint = "Toque no número com contorno dourado em cada canal.";
      }
      return m;
    };
    radio.hud = function(r) {
      const open = r.data.onAir && !r.training, q = open && R.radioLine(r);
      choices(r, open ? "radio" + r.data.stage + ":" + r.data.transmitted : "", q ? q.options : [], (word) => P.action("answer", word));
    };
    radio.action = function(r, name, arg) {
      const d = r.data;
      if (r.training) return radioBase.action(r, name, arg);
      if (name === "answer") {
        if (!d.onAir) return;
        const q = R.radioLine(r);
        if (arg !== q.answer) {
          d.energy = Math.max(5, d.energy - 8);
          return P.feedback("“" + arg + "” não completa este recado. Leia a frase inteira.", true);
        }
        d.onAir = false;
        d.stable = 0.65;
        radioBase.action(r, "send");
        if (this === radio || r) r.feedback = "✓ No ar: " + q.text.replace("___", q.answer);
        return;
      }
      if (d.onAir) return;
      if (name === "send") {
        if ((d.stable || 0) < 0.65) return radioBase.action(r, name, arg);
        d.onAir = true;
        V.Audio.sfx("observe");
        return;
      }
      return radioBase.action(r, name, arg);
    };
    radio.update = function(r, dt) {
      if (r.data.onAir) return;
      return radioBase.update(r, dt);
    };
    radio.key = (r, k) => r.data.onAir ? digit(k, r) || true : radioBase.key(r, k);
  })();
});
