/* Registered module: cooking-service */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("cooking-service", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  /* Every dish is cooked for somebody. The order comes in English and changes how the same
     recipe must be prepared: how much to pour, when to take it out, how many pieces to serve. */
  (function cookingService() {
    "use strict";
    const V = window.V, P = V.Playground, K = V.Cooking, D = V.CookingData, W = V.CookingWorkshop, H = V.ChallengeCatalog, ID = D.id, C = P.controllers[ID], esc = V.escape, R = V.ChallengeRules;
    const guests = [["teacher", "Teacher Ana"], ["student", "Beto"], ["musician", "Ivo"], ["gardener", "Dona Lia"], ["elder", "Seu Nilo"], ["scientist", "Dr. Zuri"], ["journalist", "Malik"], ["librarian", "Eva"], ["vendor", "Rosa"], ["percussionist", "Tami"]];
    const pours = { "moqueca-pour": ["coconut milk", "leite de coco"], "vatapa-pour": ["coconut milk", "leite de coco"], "mungunza-pour": ["milk", "leite"], "koesister-pour": ["syrup", "calda"], "bobotie-pour": ["egg topping", "cobertura de ovos"], "malva-sauce-pour": ["sauce", "calda"], "muamba-pour": ["broth", "caldo"] };
    const spices = { "fish-season": ["seasoning", "tempero"], "mungunza-season": ["cinnamon", "canela"], "koesister-season": ["coconut", "coco"], "baiao-season": ["cheese", "queijo"], "geelrys-season": ["turmeric", "cúrcuma"], "muamba-season": ["pepper", "pimenta"] };
    const smooth = { "pap-stir": 1, "funge-stir": 1 };
    const cooked = {
      fry: { light: ["Not too fried, please.", "Sem fritar demais, por favor."], golden: ["Golden brown, please.", "Bem dourado, por favor."], crispy: ["Extra crispy, please!", "Extra crocante, por favor!"] },
      bake: { light: ["Soft in the middle, please.", "Macio no meio, por favor."], golden: ["Golden brown on top, please.", "Dourado por cima, por favor."], crispy: ["Well done, please!", "Bem assado, por favor!"] }
    };
    const number = ["zero", "one", "two", "three", "four"], numero = ["zero", "um", "dois", "três", "quatro"];

    // Which wishes make sense for this recipe, read from its own steps and plate.
    K.wishes = function(recipe, next) {
      const pick = (list) => list[Math.floor(next() * list.length)], out = [];
      recipe.steps.forEach((s, step) => {
        if (s.kind === "pour" && pours[s.visual]) {
          const [en, pt] = pours[s.visual], want = pick(["little", "some", "lots"]);
          out.push({ type: "pour", step, want, ...{ little: { en: "Just a little " + en + ", please.", pt: "Só um pouco de " + pt + ", por favor." }, some: { en: "Some " + en + ", not too much.", pt: "Um tanto de " + pt + ", sem exagero." }, lots: { en: "Lots of " + en + ", please!", pt: "Bastante " + pt + ", por favor!" } }[want] });
        }
        if (cooked[s.kind]) {
          const want = pick(["light", "golden", "crispy"]), [en, pt] = cooked[s.kind][want];
          out.push({ type: "done", step, want, en, pt });
        }
        if (s.kind === "season" && spices[s.visual]) {
          const [en, pt] = spices[s.visual], want = pick([1, 3]);
          out.push({ type: "spice", step, want, en: want === 1 ? "Go easy on the " + en + ", please." : "Extra " + en + ", please!", pt: want === 1 ? "Pouco " + pt + ", por favor." : "Capriche: " + pt + " em dobro, por favor!" });
        }
        if (smooth[s.visual]) out.push({ type: "smooth", step, want: "smooth", en: "Nice and smooth, please.", pt: "Bem lisinho, sem grumos, por favor." });
        if (s.kind === "plate") {
          const parts = V.CookingWorkshopData.plans[recipe.id]?.parts || [], same = parts.length > 1 && parts.every((p) => p.food === parts[0].food && !p.after), bowl = same && parts[0].fill;
          if (!same) return;
          const want = 1 + Math.floor(next() * parts.length);
          out.push(bowl ? { type: "portion", step, want, ...[{ en: "A small portion, please.", pt: "Uma porção pequena, por favor." }, { en: "A medium portion, please.", pt: "Uma porção média, por favor." }, { en: "A full bowl, please!", pt: "Uma tigela cheia, por favor!" }][want - 1] } : { type: "portion", step, want, en: want === 1 ? "Just one piece, please." : number[want][0].toUpperCase() + number[want].slice(1) + " pieces, please.", pt: want === 1 ? "Só um pedaço, por favor." : numero[want][0].toUpperCase() + numero[want].slice(1) + " pedaços, por favor." });
        }
      });
      return out;
    };
    K.order = function(r) {
      const d = r?.data;
      if (!d || r.training) return null;
      if (!d.order) {
        const next = R.seeded("order" + (r.seed ??= Math.floor(Math.random() * 1e9)) + ":" + d.stage + ":" + (r.arcade?.leg || 0)), recipe = this.recipe(r);
        const ahead = this.wishes(recipe, next).filter((w) => w.step > d.step || w.step === d.step && !d.placed?.length && !d.cooked && !d.fill), types = [...new Map(R.shuffle(ahead, next).map((w) => [w.type, w])).values()];
        const [who, name] = guests[Math.floor(next() * guests.length)];
        d.order = { who, name, likes: types.slice(0, recipe.difficulty === 1 ? 1 : 2).sort((a, b) => a.step - b.step) };
      }
      return d.order;
    };
    K.orderFor = function(r, type) {
      if (!r || r.training) return null;
      const step = r.data.step;
      return this.order(r)?.likes.find((w) => w.type === type && w.step === step) || null;
    };
    // Called when a step ends: did it match what was asked?
    K.judge = function(r) {
      if (r.training) return;
      const d = r.data;
      for (const w of this.order(r).likes) {
        if (w.step !== d.step) continue;
        if (w.type === "pour") w.got = this.pourZones(r).find((z) => d.fill >= z.from && d.fill <= z.to)?.id;
        if (w.type === "done") w.got = this.doneness(r).zones.find((z) => (d.takenAt ?? 1) >= z.from && (d.takenAt ?? 1) < z.to)?.id || "crispy";
        if (w.type === "spice" || w.type === "portion") w.got = d.placed.length;
        if (w.type === "smooth") w.got = d.quality >= 0.8 ? "smooth" : "lumpy";
        w.ok = w.got === w.want;
        this.popup(r, 480, 150, w.ok ? "Como o cliente pediu!" : "Não foi bem o pedido…", w.ok ? "#aef5c0" : "#ffc2a6");
      }
      ticket(r);
    };

    // ---- The ticket stays beside the counter -------------------------------------------
    function ticket(r) {
      const scene = V.$("#pg-scene"), order = K.order(r);
      if (!scene || !order) return V.$("#cook-ticket")?.remove();
      let el = V.$("#cook-ticket");
      if (!el) {
        el = document.createElement("aside");
        el.id = "cook-ticket";
        el.setAttribute("aria-label", "Pedido do cliente");
        scene.append(el);
      }
      const key = [r.id, r.data.stage, r.translations, r.data.step, ...order.likes.map((w) => w.ok)].join();
      if (el.dataset.key === key) return;
      el.dataset.key = key;
      const fallback = { en: "Surprise me with your best!", pt: "Me surpreenda com o seu melhor!", step: -1 };
      el.innerHTML = `<header>${V.UI.portrait(order.who, 0, 52)}<span><strong>${esc(order.name)}</strong><small>${esc(K.recipe(r).name)}</small></span></header><ul>${(order.likes.length ? order.likes : [fallback]).map((w) => `<li class="${w.ok === true ? "yes" : w.ok === false ? "no" : w.step === r.data.step ? "now" : ""}"><b lang="en">${esc(w.en)}</b>${r.translations === false ? "" : `<small>${esc(w.pt)}</small>`}</li>`).join("")}</ul>`;
      V.UI.paintPortraits();
    }
    const verbs = { wash: "wash = lavar", cut: "chop = picar", grind: "grind = moer", stir: "stir = mexer", shape: "shape = modelar", fry: "fry = fritar", plate: "serve = servir", scale: "scale = descamar", season: "season = temperar", layer: "layer = montar em camadas", pour: "pour = despejar", simmer: "simmer = cozinhar em fogo baixo", steam: "steam = cozinhar no vapor", bake: "bake = assar", grate: "grate = ralar", knead: "knead = sovar", fold: "fold = dobrar" };
    const model = C.model.bind(C);
    C.model = function(r) {
      const m = model(r), s = K.step(r), d = r.data;
      if (r.training) return m;
      m.request = s.title;
      m.support = K.recipe(r).name + " · etapa " + (d.step + 1) + " de " + K.steps(r).length + " · " + (s.visual === "plantain-peel" ? "peel = descascar" : verbs[s.kind] || "");
      const wish = K.order(r).likes.find((w) => w.step === d.step && w.ok === undefined);
      if (wish) m.hint = { pour: "Veja o pedido: a little, some ou lots? Segure para despejar e solte na medida.", done: "Mantenha o fogo no verde" + (s.kind === "fry" ? ", vire" : "") + " e retire no ponto do pedido: " + (s.kind === "bake" ? "soft, golden ou well done." : "light, golden ou crispy."), spice: "Quanto tempero o cliente quer? Toque em cada marca e pare com Q quando estiver bom.", portion: "Quantas porções o cliente pediu? Sirva e confirme com Q.", smooth: "Mexa com ritmo constante, sem pressa, para não empelotar." }[wish.type];
      else if (s.kind === "cut" && !r.calm) m.hint = "Corte quando a faca passar pela linha: S, ↓ ou arraste para baixo.";
      return m;
    };
    const hud = C.hud?.bind(C);
    C.hud = function(r) {
      hud?.(r);
      ticket(r);
    };

    // ---- The guest tastes the dish --------------------------------------------------------
    const review = (happy, total, average) => happy === total && average >= 84 ? ["Delicious! Just how I like it.", "Delicioso! Do jeitinho que eu gosto.", 1] : happy === total ? ["Very tasty, thank you!", "Muito gostoso, obrigado!", 1] : happy ? ["It's good, but not quite what I ordered.", "Está bom, mas não foi bem o que pedi.", 0] : ["Hmm… this isn't what I ordered.", "Hum… não foi isso que eu pedi.", 2];
    const finish = P.finish.bind(P);
    P.finish = function() {
      const r = this.active;
      if (r?.game === ID && !r.training && !r.finished && r.data.done && !r.data.tipped) {
        r.data.tipped = true;
        const tips = (r.data.order?.likes || []).filter((w) => w.ok).length * 6;
        if (tips && !V.ProfessorStudio?.freePlay) {
          V.Life.award("cooking-tip:" + r.id + ":" + r.data.stage + ":" + (r.arcade?.leg || 0), tips);
          (r.rewards ||= { coins: 0, xp: 0 }).coins += tips;
          r.data.tip = tips;
        }
        r.score += tips * 10;
      }
      return finish();
    };
    const result = P.result.bind(P);
    P.result = function(r) {
      if (r.game === ID && r.data.results?.length) r.stars = K.stars(r);
      const out = result(r), box = V.$(".pg-result"), footer = V.$(".modal-footer"), d = r.data;
      if (r.game !== ID || !box || !footer) return out;
      const recipe = K.recipe(r), list = d.results || [], average = list.length ? Math.round(list.reduce((n, x) => n + (x.points ?? 100), 0) / list.length) : 100, order = d.order, likes = order?.likes || [], happy = likes.filter((w) => w.ok).length, [en, pt, face] = review(happy, likes.length, average), stage = d.stage || 0, following = (stage + 1) % D.recipes.length;
      const modal = V.$(".modal");
      modal.classList.remove("cooking-result-modal");
      modal.classList.add("cf-modal", "cook-served");
      V.$("#modal-title").textContent = recipe.name;
      V.$("#modal-subtitle").textContent = recipe.region;
      box.className = "pg-result cook-review";
      box.innerHTML = `<div class="cook-review-plate"><canvas width="640" height="352" role="img" aria-label="${esc(recipe.name)} no prato"></canvas><span class="cf-stars" role="img" aria-label="${r.stars} de 3 estrelas">${[0, 1, 2].map((i) => `<i class="${i < r.stars ? "on" : ""}" style="--i:${i}"></i>`).join("")}</span></div><div class="cook-review-guest">${order ? `<div class="cook-review-say">${V.UI.portrait(order.who, face, 76)}<blockquote><strong lang="en">${esc(en)}</strong><small>${esc(pt)}</small></blockquote></div><ul>${likes.map((w) => `<li class="${w.ok ? "yes" : "no"}"><b lang="en">${esc(w.en)}</b></li>`).join("")}</ul>` : ""}<dl class="cf-stats"><div><dt>Capricho</dt><dd>${average}%</dd></div><div><dt>Pontos</dt><dd>${r.score}</dd></div><div><dt>Moedas</dt><dd>${r.rewards?.coins || 0}</dd></div></dl>${recipe.tip ? `<p class="cf-note">${esc(recipe.tip)}</p>` : ""}</div>`;
      const canvas = box.querySelector("canvas"), c = canvas.getContext("2d"), serve = () => {
        c.clearRect(0, 0, 640, 352);
        c.imageSmoothingQuality = "high";
        W.plate(c, r, 320, 180, 1.32, true);
      };
      serve();
      // A quick cook can finish before the last pictures arrive.
      for (const wait of [350, 1100, 2600]) setTimeout(() => canvas.isConnected && serve(), wait);
      V.UI.paintPortraits();
      if (V.DuoChallenges.isChild) return out;
      const go = (index) => () => {
        V.UI.onClose = null;
        V.UI.close();
        this.closeResult(r, false);
        this.launch(ID, null, { kind: "stage", id: ID + "-" + index, stage: index });
      };
      footer.innerHTML = `<button id="cook-result-book" class="secondary">Escolher receita</button><button id="cook-result-replay" class="secondary">Outro cliente, mesma receita</button><button id="cook-result-next" class="primary">Próxima: ${esc(D.recipes[following].name)}</button>`;
      V.$("#cook-result-next").onclick = go(following);
      V.$("#cook-result-replay").onclick = go(stage);
      V.$("#cook-result-book").onclick = () => {
        V.UI.onClose = null;
        V.UI.close();
        this.closeResult(r, false);
        H.detail("play:" + ID);
      };
      return out;
    };

    // ---- Choosing a recipe: the dishes themselves instead of a drop-down list ----------------
    const detail = H.detail.bind(H);
    H.detail = function(key, ...args) {
      const out = detail(key, ...args), modal = V.$(".challenge-detail-modal"), select = V.$("#challenge-level");
      if (key !== "play:" + ID || !modal || !select) return out;
      modal.classList.add("cook-menu");
      const records = P.ensure().stageRecords?.[ID] || {}, done = D.recipes.filter((x, i) => records[i]?.completed).length, run = this.run(this.item(key));
      V.$("#modal-subtitle").textContent = done ? done + " de " + D.recipes.length + " receitas prontas" : "Escolha um prato";
      modal.querySelector(".cooking-detail-preview")?.remove();
      const host = modal.querySelector(".challenge-detail"), picker = document.createElement("section");
      picker.className = "cook-picker";
      picker.innerHTML = `<div class="cook-dishes" role="radiogroup" aria-label="Receitas">${D.recipes.map((x, i) => `<button type="button" role="radio" data-dish="${i}">${V.Progress.icon(x.output, 58)}<strong>${esc(x.name.split(" · ")[0])}</strong><small>${records[i]?.completed ? "★".repeat(records[i].stars || 1) : ["fácil", "média", "elaborada"][(x.difficulty || 2) - 1]}</small></button>`).join("")}</div><div class="cook-chosen" aria-live="polite"></div>`;
      host.replaceWith(picker);
      const show = (index) => {
        select.value = String(index);
        const x = D.recipes[index];
        picker.querySelectorAll("[data-dish]").forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.dish === index)));
        picker.querySelector(".cook-chosen").innerHTML = `<strong>${esc(x.name)}</strong><span>${esc(x.region)}</span><p>${esc(x.context)}</p>`;
      };
      picker.querySelectorAll("[data-dish]").forEach((b) => b.onclick = () => {
        const normal = V.$('input[name="challenge-mode"][value="normal"]');
        if (normal && !normal.checked) {
          normal.checked = true;
          normal.dispatchEvent(new Event("change"));
        }
        show(+b.dataset.dish);
      });
      const first = D.recipes.findIndex((x, i) => !records[i]?.completed);
      show(run ? run.data.stage : Math.max(0, +select.value || first));
      V.$("#challenge-level-field").hidden = true;
      V.$("details.challenge-options")?.removeAttribute("open");
      const book = V.$("#cooking-open-book");
      if (book) book.textContent = "Histórias das receitas";
      return out;
    };
  })();
});
