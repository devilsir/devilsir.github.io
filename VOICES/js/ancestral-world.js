/* Registered module: ancestral-world */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("ancestral-world", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function ancestralWorld() {
    "use strict";
    const V = window.V, D = V.AncestralData, C = V.Cozy, W = V.World, R = V.Rooms, S = V.SceneDesign, T = 48, esc = V.escape, copy = (x) => JSON.parse(JSON.stringify(x));
    const maps = ["ancestral-quarter", "interior-umbanda", "interior-candomble", "interior-botica"];
    const recuts = window.VoicesSpriteRecuts?.props || {};
    for (const frames of Object.values(recuts)) {
      for (const path of Object.values(frames)) V.AdventureArt[path] = path;
    }
    const art = V.AncestralArt = {
      sheets: { characters: { key: "ancestral-characters", cols: 4, rows: 4 }, places: { key: "ancestral-places", cols: 4, rows: 4 }, items: { key: "ancestral-items", cols: 4, rows: 3 }, furniture: { key: "ancestral-furniture", cols: 6, rows: 4 } },
      bounds: {},
      clips: {},
      draw(ctx, sheet, index, x, y, size, flip = false) {
        const s = this.sheets[sheet], recut = V.Assets.images[recuts[sheet]?.[index]];
        const isolated = V.Assets.ready(recut), img = isolated ? recut : V.Assets.images[s?.key];
        if (!V.Assets.ready(img)) return;
        const cw = img.width / s.cols, ch = img.height / s.rows;
        const b = isolated ? [0, 0, img.width, img.height] : this.bounds[sheet]?.[index] || [index % s.cols * cw, Math.floor(index / s.cols) * ch, cw, ch];
        const scale = Math.min(size / b[2], size / b[3]), clip = isolated ? null : this.clips[sheet]?.[index];
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(Math.round(x), Math.round(y));
        if (flip) ctx.scale(-1, 1);
        if (clip) {
          ctx.beginPath();
          clip.forEach(([px, py], i) => {
            const dx = (px - b[0] - b[2] / 2) * scale, dy = (py - b[1] - b[3]) * scale;
            i ? ctx.lineTo(dx, dy) : ctx.moveTo(dx, dy);
          });
          ctx.closePath();
          ctx.clip();
        }
        ctx.drawImage(img, ...b, -b[2] * scale / 2, -b[3] * scale, b[2] * scale, b[3] * scale);
        ctx.restore();
      },
      tile(ctx, sheet, index, x, y, size) {
        this.draw(ctx, sheet, index, x + size / 2, y + size, size);
      },
      icon(sheet, index, size = 64) {
        return `<canvas class="roots-sprite" data-roots-sheet="${sheet}" data-roots-sprite="${index}" width="${size}" height="${size}" aria-hidden="true"></canvas>`;
      },
      paint() {
        V.$$("[data-roots-sheet]").forEach((c) => {
          const ctx = c.getContext("2d");
          ctx.clearRect(0, 0, c.width, c.height);
          this.draw(ctx, c.dataset.rootsSheet, +c.dataset.rootsSprite, c.width / 2, c.height - 3, c.height - 6);
        });
      }
    };
    Object.assign(V.AdventureArt, { "ancestral-characters": "assets/ancestral/characters.webp", "ancestral-places": "assets/ancestral/places.webp", "ancestral-items": "assets/ancestral/items.webp", "ancestral-furniture": "assets/ancestral/home-variations.webp" });
    const propNames = ["Fachada \xB7 Casa das \xC1guas Claras", "Fachada \xB7 Il\xEA da Mem\xF3ria Viva", "Fachada \xB7 Botica Ra\xEDzes", "Port\xE3o do jardim", "Mesa de acolhimento", "Nicho de conviv\xEAncia", "Instrumentos \xB7 rum, rumpi e l\xE9", "Estante de hist\xF3ria oral", "Roda de bancos", "Vaso de folhagem", "Painel de folhas", "Prateleira da botica", "Bancada de preparo", "Canteiro de ervas", "Ervas em secagem", "Pia de conviv\xEAncia"];
    const propTexts = { 3: "O port\xE3o marca o acesso ao jardim compartilhado. Pergunte \xE0 casa antes de entrar em uma \xE1rea reservada.", 4: "\xC1gua, flores e um caderno recebem quem chega. A roda p\xFAblica come\xE7a pela escuta e pelo respeito \xE0s orienta\xE7\xF5es da casa.", 5: "Este espa\xE7o de refer\xEAncia apresenta mem\xF3ria e pertencimento. As formas de organizar um terreiro variam entre comunidades.", 6: "Rum, rumpi e l\xE9 s\xE3o nomes de tr\xEAs atabaques em tradi\xE7\xF5es do Candombl\xE9. Toques e formas de participa\xE7\xE3o pertencem aos contextos de cada casa.", 7: "Relatos orais guardam trabalho, afeto, resist\xEAncia e conhecimento. O caderno registra quem falou e pede autoriza\xE7\xE3o para compartilhar a hist\xF3ria.", 8: "Os bancos formam uma roda: cada pessoa tem tempo para falar e tamb\xE9m para escutar.", 9: "Folhas t\xEAm nomes e hist\xF3rias. Conhecer a planta exige mais do que reconhecer sua cor ou seu aroma.", 10: "Compare as fichas e os nomes das plantas. Um nome popular pode designar esp\xE9cies diferentes.", 11: "Os potes da botica mant\xEAm nome, proced\xEAncia e data vis\xEDveis. Informa\xE7\xE3o faz parte do cuidado com o que se guarda.", 12: "Use a bancada interativa ao lado para consultar as receitas e preparar itens com os ingredientes da mochila.", 13: "O canteiro re\xFAne cultivo e aprendizagem. As sementes entregues por Jacira ser\xE3o identificadas antes de plantar.", 14: "A secagem e o armazenamento fazem parte dos conhecimentos sobre plantas. As fichas registram a origem de cada lote.", 15: "A \xE1gua \xE9 compartilhada. Use o necess\xE1rio, mantenha a bacia limpa e deixe o espa\xE7o preparado para a pr\xF3xima pessoa." };
    V.sceneAssets.push(...propNames.map((name, index) => ({ id: "ancestral-prop-" + index, family: "ancestral", index, name, category: "ancestralidade", description: name, layer: index === 8 ? "ground" : "object", solid: index !== 8, size: index < 3 ? 7 : 2.4, solidFootprint: index === 8 ? [] : { x: 0.15, y: 0.78, width: 0.7, height: 0.18 } })));
    const oldProp = C.prop.bind(C);
    C.prop = function(ctx, family, index, x, y, size, ...args) {
      if (family === "ancestral") return art.tile(ctx, "places", index, x, y, size);
      return oldProp(ctx, family, index, x, y, size, ...args);
    };
    const root = { name: "Caminhos da Ancestralidade", width: 48, height: 38, purpose: "Casa de Umbanda, terreiro de Candombl\xE9 e Botica Ra\xEDzes: cren\xE7a, mem\xF3ria, ervas e conviv\xEAncia.", palette: ["#526e50", "#bba880", "#ede0bb"], floor: "grass", spawn: [24, 32], meeting: [24, 26], paths: [[5, 23, 37, 4], [7, 16, 3, 10], [25, 12, 3, 15], [38, 18, 3, 9], [23, 25, 3, 10]], decor: [], scenes: [], positions: {}, routines: {}, anchors: [], rugs: [], zones: [], surfaces: [], buildings: [{ x: 3, y: 9, w: 10, h: 7, label: "CASA DAS \xC1GUAS CLARAS", culture: 0, color: "#b3cbcf" }, { x: 20, y: 4, w: 12, h: 8, label: "IL\xCA DA MEM\xD3RIA VIVA", culture: 1, color: "#cdb67c" }, { x: 35, y: 11, w: 9, h: 7, label: "BOTICA RA\xCDZES", culture: 2, color: "#99ae82" }], construction: { version: 1, rooms: [], doors: [], actors: [], navigation: [] }, adventure: { version: 3, architecture: { walls: [], mounts: [], signs: [] }, lights: [], regions: [], encounters: [], triggers: [] } };
    for (const [x, y] of [[3, 3], [15, 4], [36, 4], [44, 6], [3, 29], [43, 30]]) root.decor.push(["world", 0, x, y, 2.2, true]);
    for (const [x, y] of [[15, 25], [29, 25]]) root.scenes.push({ id: "custom-ancestral-seat-" + x, kind: "seat", family: "ancestral", prop: 8, x, y, size: 2.6, title: "Roda de conviv\xEAncia", text: "Um lugar para descansar entre as visitas." });
    root.adventure.lights = [[10, 21], [27, 19], [39, 22], [23, 30]].map(([x, y], i) => ({ id: "roots-lamp-" + i, type: "street", x: x * T, y: y * T, elevation: 110, radius: 210, intensity: 0.5, color: "#ffe1a1", enabled: true, schedule: "night" }));
    C.layouts["ancestral-quarter"] = root;
    S.defaults["ancestral-quarter"] = copy(root);
    S.raw["ancestral-quarter"] = W.base("ancestral-quarter", "community", 48, 38);
    S.objectRegistry["ancestral-quarter"] = {};
    const interiors = {};
    for (const [id, name, floor] of [["umbanda", "Casa das \xC1guas Claras \xB7 Umbanda", 2], ["candomble", "Il\xEA da Mem\xF3ria Viva \xB7 Candombl\xE9", 1], ["botica", "Botica Ra\xEDzes \xB7 ervas e preparo", 3]]) {
      const key = "interior-" + id, d = V.City.room(key, name, 28, 22, "rectangle", floor);
      V.City.maps.splice(V.City.maps.indexOf(key), 1);
      d.floor = id === "botica" ? "wood" : "stone";
      d.purpose = id === "umbanda" ? "Escuta, ancestralidade e diversidade das linhas da Umbanda." : id === "candomble" ? "Conviv\xEAncia, mem\xF3ria, na\xE7\xF5es e refer\xEAncias dos orix\xE1s." : "Cultivo, nomes das ervas, com\xE9rcio e receitas da aventura.";
      d.spawn = [15, 24];
      d.rugs = id === "umbanda" ? [[5, 8, 7, 7, "#b4cfd0"], [18, 8, 7, 7, "#d7c89e"]] : id === "candomble" ? [[5, 11, 20, 4, "#b5a37b"]] : [[5, 7, 18, 4, "#b2be8d"]];
      V.City.architecture(d);
      interiors[id] = d;
    }
    const place = (where, id, prop, x, y, size = 2.5) => interiors[where].scenes.push({ id: "custom-roots-" + id, kind: "notice", family: "ancestral", prop, x, y, size, title: propNames[prop], text: propTexts[prop] || propNames[prop] });
    for (const row of [["umbanda", "welcome", 4, 14, 5, 3], ["umbanda", "niche", 5, 5, 6, 2.5], ["umbanda", "drums", 6, 25, 6, 2.6], ["umbanda", "oral", 7, 5, 20, 2.8], ["umbanda", "garden", 13, 24, 21, 2.8], ["umbanda", "plant", 9, 19, 5, 2.1], ["candomble", "reading", 7, 5, 6, 3], ["candomble", "drums", 6, 25, 6, 3], ["candomble", "circle", 8, 15, 18, 3], ["candomble", "leaf", 9, 25, 23, 2.5], ["candomble", "basin", 15, 5, 22, 2.5], ["botica", "jars", 11, 6, 6, 3], ["botica", "bench", 12, 14, 17, 3], ["botica", "garden", 13, 24, 19, 3], ["botica", "dry", 14, 24, 6, 2.7], ["botica", "labels", 10, 20, 14, 2.4], ["botica", "water", 15, 5, 20, 2.6]]) place(...row);
    // A proper partition has a broad open doorway; it divides the library corner
    // from the reception while preserving access for the player and the guide.
    for (const id of ["umbanda", "candomble"]) V.Architecture.geometry(interiors[id]).walls.push({ id: "roots-partition-" + id, a: [16 * T, 4 * T], b: [16 * T, 10 * T], height: 110, thickness: 9, color: id === "umbanda" ? "#d7ded4" : "#dac9a0", openings: [{ u: 0.75, width: 135 }] });
    V.City.link("neighborhood", "ancestral-quarter", 42, 25, 24, 34, "Caminhos da Ancestralidade", "Bairro das Janelas", "passage", false);
    for (const [id, b] of [["umbanda", root.buildings[0]], ["candomble", root.buildings[1]], ["botica", root.buildings[2]]]) V.City.link("ancestral-quarter", "interior-" + id, b.x + b.w / 2, b.y + b.h, 16, 26, interiors[id].name, "Sair para o p\xE1tio");
    for (const id of ["umbanda", "candomble", "botica"]) {
      const door = root.construction.doors.find((d) => d.id === "city-door-ancestral-quarter-interior-" + id);
      if (door) {
        door.visualMode = "shadow";
        door.mode = "auto";
        door.appearance = 0;
      }
    }
    const authored = {};
    for (const id of maps) {
      authored[id] = copy(C.layouts[id]);
      S.defaults[id] = copy(C.layouts[id]);
      S.raw[id] = id === "ancestral-quarter" ? W.base(id, "community", 48, 38) : R.raw(id, C.layouts[id]);
      S.objectRegistry[id] ||= {};
    }
    for (const p of D.people) S.objectRegistry[p.map][p.character] = { id: p.character, type: "resident" };
    S.defaults.neighborhood = copy(C.layouts.neighborhood);
    const neighborhoodDoor = copy(C.layouts.neighborhood.construction.doors.find((d) => d.to?.map === "ancestral-quarter"));
    const A = V.Ancestral = {
      maps,
      authored,
      people: new Map(D.people.map((p) => [p.id, p])),
      ensure() {
        const a = V.Progress.ensure();
        if (!a) return null;
        if (!a.ancestral || typeof a.ancestral !== "object" || Array.isArray(a.ancestral)) a.ancestral = { version: 1, met: [], activities: {}, runs: {}, tutorials: [], crafted: {}, deliveries: [], claimLedger: {} };
        const s = a.ancestral;
        for (const k of ["met", "tutorials", "deliveries"]) if (!Array.isArray(s[k])) s[k] = [];
        for (const k of ["activities", "runs", "crafted", "claimLedger"]) if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {};
        s.version = 1;
        return s;
      },
      person(id) {
        return this.people.get(String(id).replace(/^ancestral-/, ""));
      },
      hydrate(m) {
        if (!m || !maps.includes(m.id)) return;
        const add = (o) => {
          if (!m.objects.some((x) => x.id === o.id)) {
            m.objects.push(o);
            if (o.ancestral) {
              C.preparePerson(m, o);
              o.stationary = true;
              o.nextIcon = Infinity;
            }
          }
        };
        for (const p of D.people.filter((p2) => p2.map === m.id)) {
          const saved = m.design.positions?.[p.character], at = R.safe(m, saved ? { x: saved[0] * T + 24, y: saved[1] * T + 24 } : { x: p.x * T, y: p.y * T }, 12) || { x: p.x * T, y: p.y * T };
          add({ id: p.character, type: "resident", character: p.character, label: "Conversar com " + p.name, ancestral: p.id, resident: { id: p.character, character: p.character, name: p.name, role: p.role, lines: p.lines, repeat: p.lines[0] }, x: at.x, y: at.y, stationary: true, interactionRange: 88, dir: 0, ancestralSprite: p.sprite });
        }
        const books = m.id === "interior-umbanda" ? ["umbanda", "entities", "diversity"] : m.id === "interior-candomble" ? ["candomble", "orixas"] : m.id === "interior-botica" ? ["herbs"] : [];
        books.forEach((id, i) => {
          const reading = D.readings.find((r) => r.id === "roots-" + id);
          add({ id: reading.id, type: "reading", reading, label: "Ler: " + reading.title, x: (5 + i * 5) * T, y: 23 * T, interactionRange: 90, rootsBook: true });
        });
        for (const q of D.missions.filter((q2) => q2.map === m.id && q2.activity)) {
          const p = this.person(D.activities.find((g) => g.id === q.activity)?.person), x = (p?.x || 14) * T, y = ((p?.y || 14) + 1.5) * T;
          add({ id: "roots-workbench-" + q.id, type: "workbench", mission: q.id, ancestralActivity: q.activity, label: q.title + " \xB7 desafio", x, y, interactionRange: 86 });
        }
        if (m.id === "interior-botica") {
          add({ id: "roots-shop", type: "roots-action", rootsAction: "shop", label: "Botica \xB7 comprar ervas", x: 11 * T, y: 8 * T, interactionRange: 100 });
          add({ id: "roots-craft", type: "roots-action", rootsAction: "craft", label: "Preparar po\xE7\xF5es e comidas", x: 14 * T, y: 18 * T, interactionRange: 100 });
          add({ id: "roots-seed-box", type: "roots-action", rootsAction: "pickup", label: "Retirar a caixa de sementes", x: 23 * T, y: 11 * T, interactionRange: 90 });
        }
        if (m.id === "interior-umbanda") add({ id: "roots-seed-garden", type: "roots-action", rootsAction: "deliver", label: "Entregar sementes ao jardim", x: 24 * T, y: 22 * T, interactionRange: 90 });
      },
      startMission(q) {
        V.Living.ensure();
        if (!V.state.sideQuests[q.id]) V.state.sideQuests[q.id] = { started: true, step: 0, done: false, progress: [] };
        V.Living.reconcile(q.id);
      },
      talk(id) {
        const p = this.person(id);
        if (!p || !V.state) return;
        for (const q of D.missions.filter((q2) => q2.owner === p.character)) this.startMission(q);
        V.Dialogue.start(p.lines, () => {
          const s = this.ensure();
          if (!s.met.includes(p.id)) s.met.push(p.id);
          if (!V.state.residentTalks.includes(p.character)) V.state.residentTalks.push(p.character);
          V.Living.event("talk", p.character);
          V.Companions?.check();
          V.Save.save();
          if (!V.Companions?.following(p.id)) this.profile(p.id);
        });
      },
      profile(id) {
        const p = this.person(id);
        if (!p) return;
        const g = D.activities.find((g2) => g2.person === p.id), q = D.missions.find((q2) => q2.owner === p.character), known = V.Companions?.unlocked(p.id);
        V.UI.modal(p.name, p.role, `<div class="roots-profile">${art.icon("characters", p.sprite, 160)}<div><span class="roots-kicker">${p.place === "umbanda" ? "CASA DAS \xC1GUAS CLARAS" : p.place === "candomble" ? "IL\xCA DA MEM\xD3RIA VIVA" : "BOTICA RA\xCDZES"}</span><h3>${known ? "V\xEDnculo dispon\xEDvel" : "Para caminhar com esta companhia"}</h3><p>${esc(p.requirement)}</p>${q ? `<p class="roots-task-state">${V.state.sideQuests[q.id]?.done ? "\u2713 Miss\xE3o conclu\xEDda" : "Miss\xE3o: " + esc(q.title)}</p>` : ""}</div></div><div class="roots-profile-actions"><button id="roots-talk-again" class="secondary">Conversar novamente</button>${g ? `<button id="roots-person-challenge" class="primary">${esc(g.title)}</button>` : ""}${p.place === "botica" ? '<button id="roots-person-shop" class="secondary">Ervas e receitas</button>' : ""}${q ? '<button id="roots-person-mission" class="secondary">Ver miss\xE3o</button>' : ""}</div>`, `<button id="roots-person-companions" class="primary">Menu de companheiros</button>`);
        V.$(".modal").classList.add("roots-modal");
        V.$("#roots-talk-again").onclick = () => this.talk(id);
        V.$("#roots-person-challenge")?.addEventListener("click", () => V.AncestralActivities.open(g.id));
        V.$("#roots-person-shop")?.addEventListener("click", () => V.Botica.shop());
        V.$("#roots-person-mission")?.addEventListener("click", () => V.Living.showMission(q.id));
        V.$("#roots-person-companions").onclick = () => V.Companions.open();
        art.paint();
      },
      delivery(kind) {
        const q = D.missions.find((q2) => q2.id === "roots-delivery"), s = V.state.sideQuests[q.id], a = this.ensure();
        if (!s?.started) {
          V.UI.toast("Converse primeiro com Baiana Jacira na casa de Umbanda.");
          return false;
        }
        if (kind === "pickup") {
          if (s.done || a.deliveries.includes("seed-box")) {
            V.UI.toast("A caixa j\xE1 foi retirada. Leve-a ao jardim da casa de Umbanda.");
            return false;
          }
          if (s.step !== 1) return false;
          a.deliveries.push("seed-box");
          V.Progress.ensure().questItems["roots-seeds"] = 1;
          V.Living.event("pickup", "roots-seed-box");
          V.UI.toast("Caixa etiquetada guardada. Destino: jardim da Casa das \xC1guas Claras.");
        } else {
          if (!a.deliveries.includes("seed-box") || s.step !== 2) {
            V.UI.toast(s.done ? "As sementes j\xE1 est\xE3o no jardim." : "Retire a caixa etiquetada na botica antes da entrega.");
            return false;
          }
          delete V.Progress.ensure().questItems["roots-seeds"];
          V.Living.event("deliver", "roots-seed-garden");
          if (!a.claimLedger.seeds) {
            a.claimLedger.seeds = true;
            V.Progress.add("herb-mint", 3);
          }
          V.UI.toast("Sementes entregues. Jacira est\xE1 dispon\xEDvel no menu de companheiros.");
        }
        V.Companions?.check();
        V.Save.save();
        return true;
      }
    };
    const initContent = V.Living.initContent.bind(V.Living);
    V.Living.initContent = function(...args) {
      const result = initContent(...args);
      for (const r of D.readings) if (!V.learning.readings.some((x) => x.id === r.id)) V.learning.readings.push(copy(r));
      for (const s of D.sources) if (!V.content.sources.some((x) => x.id === s.id)) V.content.sources.push(copy(s));
      for (const p of D.people) V.content.characters[p.character] = { name: p.name, role: p.role, accent: p.place === "botica" ? "#93b580" : p.place === "umbanda" ? "#93bfcb" : "#d6b66e" };
      for (const w of D.words) if (!V.content.glossary.some((x) => x.en.toLowerCase() === w.en.toLowerCase())) V.content.glossary.push({ ...w, category: "culture", categoryLabel: "Hist\xF3ria e cultura", starter: false });
      return result;
    };
    V.Living.missions.push(...D.missions.map(copy));
    const compose = C.compose.bind(C);
    C.compose = function(m) {
      const result = compose(m);
      A.hydrate(m);
      return result;
    };
    const newDistricts = V.Living.newDistricts.bind(V.Living);
    V.Living.newDistricts = function() {
      const result = newDistricts();
      for (const id of maps) {
        const d = C.layouts[id], m = W.maps[id] = id === "ancestral-quarter" ? W.base(id, "community", d.width, d.height) : R.raw(id, d);
        m.name = d.name;
        if (id === "ancestral-quarter") m.buildings = d.buildings.map((b) => ({ ...b, x: b.x * T, y: b.y * T, w: b.w * T, h: b.h * T }));
      }
      return result;
    };
    V.Hooks.around(V.World, "init", "ancestral-world:init:1", (worldInit) => function() {
      const result = worldInit();
      const d = C.layouts["ancestral-quarter"];
      const m = this.maps["ancestral-quarter"] = W.base("ancestral-quarter", "community", d.width, d.height);
      m.name = d.name;
      m.buildings = d.buildings.map((b) => ({ ...b, x: b.x * T, y: b.y * T, w: b.w * T, h: b.h * T }));
      C.compose(m);
      for (const id of maps) A.hydrate(this.maps[id]);
      V.FastTravel.seed();
      V.PixCollection.seed();
      V.ObjectiveGuide.invalidate();
      return result;
    });
    const preview = S.preview.bind(S);
    S.preview = function(id, d) {
      if (id === "ancestral-quarter") {
        const m2 = W.base(id, "community", d.width, d.height), old = C.layouts[id];
        C.layouts[id] = d;
        m2.buildings = d.buildings.map((b) => ({ ...b, x: b.x * T, y: b.y * T, w: b.w * T, h: b.h * T }));
        try {
          C.compose(m2);
          return m2;
        } finally {
          C.layouts[id] = old;
        }
      }
      const m = preview(id, d);
      A.hydrate(m);
      return m;
    };
    const normalise = S.normalise.bind(S);
    S.normalise = function(doc) {
      if (doc?.maps && (doc.ancestralVersion || 0) < 1) {
        doc = copy(doc);
        for (const id of maps) doc.maps[id] ||= copy(authored[id]);
        const n = doc.maps.neighborhood;
        if (n) {
          n.construction ||= { version: 1, rooms: [], doors: [], actors: [], navigation: [] };
          if (!n.construction.doors.some((d) => d.id === neighborhoodDoor.id)) n.construction.doors.push(copy(neighborhoodDoor));
        }
        doc.ancestralVersion = 1;
      }
      return normalise(doc);
    };
    const documentDesign = S.document.bind(S);
    S.document = function(...args) {
      return { ...documentDesign(...args), ancestralVersion: 1 };
    };
    const building = C.drawBuilding.bind(C);
    C.drawBuilding = function(ctx, b, cam) {
      if (b.culture == null) return building(ctx, b, cam);
      const x = b.x - cam.x + b.w / 2, y = b.y - cam.y + b.h;
      art.draw(ctx, "places", b.culture, x, y, b.w);
    };
    V.Hooks.around(V.Cozy, "drawObject", "ancestral-world:drawObject:1", (draw) => function(ctx, o, cam, t) {
      if (o.ancestral) {
        const x = o.x - cam.x, y = o.y - cam.y;
        ctx.fillStyle = "#18362c35";
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!V.Presences?.drawObject(ctx, o, cam)) art.draw(ctx, "characters", o.ancestralSprite, x, y + 2, 88 * (o.visualScale || 1), o.dir === 1);
        if (W.nearest?.id === o.id) V.Living.marker(ctx, x, y - (V.Presences?.has(o.ancestral) ? 85 : 25), "E", "#e1ca91");
        return;
      }
      if (o.rootsAction || o.ancestralActivity) {
        const x = o.x - cam.x, y = o.y - cam.y;
        const activityProps = { memory: 7, routes: 3, paths: 3, captions: 7, plants: 10, orixas: 5, labels: 10, tools: 12, water: 15, evidence: 7, winds: 9, forest: 13 };
        art.draw(ctx, "places", o.rootsAction === "shop" ? 11 : o.rootsAction === "craft" ? 12 : o.rootsAction === "pickup" || o.rootsAction === "deliver" ? 13 : activityProps[o.ancestralActivity] ?? 10, x, y, 74);
        if (W.nearest?.id === o.id) V.Living.marker(ctx, x, y + 12, "E", "#e1ca91");
        return;
      }
      return draw(ctx, o, cam, t);
    });
    V.Hooks.around(V.Game, "interact", "ancestral-world:interact:1", (nextHook) => function(o) {
      if (!o || V.modal || V.Dialogue.active) return nextHook(o);
      if (o.ancestral) return A.talk(o.ancestral);
      if (o.ancestralActivity) {
        const q = D.missions.find((q2) => q2.id === o.mission);
        if (q) A.startMission(q);
        return V.AncestralActivities.open(o.ancestralActivity);
      }
      if (o.rootsAction) {
        if (o.rootsAction === "shop") return V.Botica.shop();
        if (o.rootsAction === "craft") return V.Botica.recipes();
        return A.delivery(o.rootsAction);
      }
      return nextHook(o);
    });
    const show = V.Dialogue.show.bind(V.Dialogue);
    V.Dialogue.show = function() {
      const result = show();
      const p = A.person(this.lines[this.index]?.speaker);
      const canvas = V.$("#dialogue-portrait");
      if (p && canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        art.draw(ctx, "characters", p.sprite, canvas.width / 2, canvas.height, canvas.height);
      }
      return result;
    };
    const rootOf = V.FastTravel.root.bind(V.FastTravel);
    V.FastTravel.root = function(id) {
      return maps.includes(id) ? "ancestral-quarter" : rootOf(id);
    };
    V.FastTravel.roots.push("ancestral-quarter");
    V.FastTravel.names["ancestral-quarter"] = root.name;
    const category = V.FastTravel.category.bind(V.FastTravel);
    V.FastTravel.category = function(id) {
      return id === "interior-botica" ? "shop" : maps.includes(id) ? "culture" : category(id);
    };
    const hours = V.Homestead.hours.bind(V.Homestead);
    V.Homestead.hours = function(id) {
      return id === "interior-botica" ? [8, 20] : hours(id);
    };
  })();
});
