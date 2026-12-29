/* Registered module: challenge-flow */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("challenge-flow", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  /* What surrounds every challenge: the catalogue, the combo, the end of a phase and the
     final result. Payments stay in challenge-economy; this file only presents them. */
  (function challengeFlow() {
    "use strict";
    const V = window.V, P = V.Playground, H = V.ChallengeCatalog, E = V.ChallengeEconomy, K = V.CultureChallenges, A = V.LearningArcade, esc = V.escape;
    const F = V.ChallengeFlow = {};
    const star = (n) => `<span class="cf-stars" role="img" aria-label="${n} de 3 estrelas">${[0, 1, 2].map((i) => `<i class="${i < n ? "on" : ""}" style="--i:${i}"></i>`).join("")}</span>`;
    const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

    // ---- Combo: long clean streaks multiply the points ------------------------------
    F.multiplier = (combo) => combo >= 16 ? 3 : combo >= 8 ? 2 : 1;
    const hit = P.hit.bind(P);
    P.hit = function(points = 100) {
      const r = this.active, m = r && !r.training ? F.multiplier(r.combo + 1) : 1;
      hit(points * m);
      if (r && m > 1 && this.fx.length) this.fx.at(-1).text += "  ×" + m;
    };
    const hud = P.hud.bind(P);
    P.hud = function(...args) {
      const out = hud(...args), r = this.active, score = V.$("#pg-score");
      if (!r || !score) return out;
      const m = F.multiplier(r.combo), goal = F.goal(r);
      score.textContent = r.training ? "" : r.score + " pontos" + (r.combo > 1 ? " · sequência " + r.combo : "") + (m > 1 ? " · pontos ×" + m : "");
      score.dataset.heat = m;
      const type = V.$("#pg-type");
      if (type) type.textContent = r.training ? "Treino com PIX" : goal ? "Capítulo " + r.context.chapter + " · fase " + Math.min(goal, F.cleared(r) + 1) + " de " + goal : r.arcade ? type.textContent : F.phase(r);
      return out;
    };
    F.phase = function(r) {
      const g = P.game(r.game), d = r.data, n = d.stage ?? d.cycle ?? d.round;
      return g.stages > 1 && Number.isInteger(n) ? "Fase " + Math.min(g.stages, (r.game === "rhythm" ? Math.floor(d.resolved / 8) : n) + 1) + " de " + g.stages : "Desafio da cidade";
    };

    // ---- Chapter challenges are short: two phases, not a whole championship ----------
    F.goal = (r) => r?.context?.kind === "campaign" && !r.training ? Math.min(2, P.game(r.game).stages || 1) : 0;
    F.cleared = (r) => Object.keys(r.phaseReceipts || {}).length;
    const checkpoint = E.checkpoint.bind(E);
    E.checkpoint = function(r) {
      const goal = F.goal(r);
      if (goal && r.phaseReward && !r.finished && F.cleared(r) >= goal) {
        r.phaseReward = null;
        return P.finish();
      }
      const stage = r?.phaseReward?.stage, out = checkpoint(r), box = V.$(".phase-result");
      if (!box || !Number.isInteger(stage)) return out;
      const best = P.ensure().stageRecords[r.game]?.[stage];
      V.$("#modal-title").textContent = "Fase " + (stage + 1) + " concluída";
      V.$("#modal-subtitle").textContent = P.game(r.game).title;
      box.querySelector(".cf-reward")?.insertAdjacentHTML("beforebegin", star(best?.stars || 1));
      V.$("#phase-continue").textContent = "Próxima fase";
      V.$("#phase-exit").textContent = "Sair e guardar";
      V.$(".modal")?.classList.add("cf-modal");
      return out;
    };
    E.art = () => "";
    E.body = (reward, total) => `<p class="cf-reward"><strong>+${reward.coins}</strong> moedas <strong>+${reward.xp}</strong> XP</p>${reward.first ? '<p class="cf-note">Primeira vez nesta fase!</p>' : ""}<p class="cf-note">Nesta partida: ${total.coins} moedas · ${total.xp} XP</p>`;

    // ---- Final result ----------------------------------------------------------------
    const result = P.result.bind(P);
    P.result = function(r) {
      const record = this.ensure().records[r.game], out = result(r), box = V.$(".pg-result"), footer = V.$(".modal-footer");
      // The kitchen presents its own dish, and some games replace these buttons.
      if (!box || !footer || r.game === V.CookingData?.id || !V.$("#pg-result-back") || !V.$("#pg-result-more")) return out;
      const extra = [...box.querySelectorAll(".journey-epilogue")], g = this.game(r.game), total = r.rewards || this.ensure().ledger[r.id] || { coins: 0, xp: 0 }, free = !r.context || ["stage", "free", "arcade"].includes(r.context.kind);
      const isBest = record && record.score === r.score && record.count > 1, why = r.stars === 3 ? "Sem erros e sem dicas. Perfeito!" : r.stars === 2 ? "Três estrelas pedem uma partida sem erros nem dicas." : "Com menos de cinco erros você chega a duas estrelas.";
      V.$("#modal-title").textContent = isBest ? "Novo recorde!" : r.stars === 3 ? "Partida perfeita!" : "Desafio concluído";
      V.$("#modal-subtitle").textContent = g.title;
      box.className = "pg-result cf-result";
      box.innerHTML = `${star(r.stars)}<p class="cf-score">${r.score}<small>pontos</small></p><p class="cf-note">${why}</p><dl class="cf-stats"><div><dt>Recorde</dt><dd>${Math.max(record?.score || 0, r.score)}</dd></div><div><dt>Maior sequência</dt><dd>${r.bestCombo}</dd></div><div><dt>Erros</dt><dd>${r.mistakes}</dd></div><div><dt>Ganhos</dt><dd>${total.coins} moedas</dd></div></dl>`;
      box.append(...extra);
      V.$(".modal").classList.add("cf-modal");
      const back = V.$("#pg-result-back"), more = V.$("#pg-result-more");
      back.textContent = free ? "Voltar à cidade" : "Continuar a aventura";
      more.textContent = "Outro desafio";
      if (free) {
        const again = document.createElement("button");
        again.id = "pg-result-again";
        again.className = "primary";
        again.textContent = "Jogar de novo";
        again.onclick = () => {
          const context = { ...r.context, stage: 0 }, id = r.game;
          V.UI.onClose = null;
          V.UI.close();
          r.returned = true;
          this.ensure().current = null;
          this.detach();
          this.launch(id, null, context);
        };
        back.className = "secondary";
        footer.prepend(more, back);
        footer.append(again);
        setTimeout(() => again.isConnected && again.focus(), 45);
      }
      return out;
    };
    P.brief = function(game, done, context, why) {
      const g = this.game(game), goal = context.kind === "campaign" ? 2 : 0;
      V.UI.modal(g.title, context.chapter ? "Capítulo " + context.chapter : "Oficina do bairro", `<div class="cf-brief"><img src="${H.thumb(H.item("play:" + game))}" alt=""><div><p>${esc(why || g.description)}</p><p class="cf-goal">${goal ? "Meta: vencer 2 fases." : esc(g.goal)}</p><p class="cf-note">${esc(g.keys)}</p></div></div>`, '<button id="pg-brief-start" class="primary">Jogar</button>');
      V.$(".modal").classList.add("cf-modal");
      V.$("#pg-brief-start").onclick = () => this.launch(game, done, context);
      return true;
    };
    const pause = P.pause.bind(P);
    P.pause = function(...args) {
      const out = pause(...args), r = this.active, body = V.$("#pg-calm")?.closest(".modal-body");
      if (!r || !body) return out;
      for (const p of body.querySelectorAll(":scope > p")) p.remove();
      const label = V.$("#pg-calm").closest("label");
      label.lastChild.textContent = " Modo tranquilo: sem pressa e sem perder por tempo";
      const keys = document.createElement("p");
      keys.className = "cf-note";
      keys.textContent = this.game(r.game).keys;
      body.append(keys);
      V.$(".modal").classList.add("cf-modal");
      return out;
    };

    // ---- Challenge of the day ----------------------------------------------------------
    const today = () => {
      const d = new Date();
      return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
    };
    F.daily = function() {
      const list = H.items().filter((g) => g.kind === "play"), day = today(), next = V.ChallengeRules.seeded("day" + day);
      next();
      return list[Math.floor(next() * list.length)];
    };
    F.dailyDone = () => P.ensure().daily === today();
    const clear = P.stageClear.bind(P);
    P.stageClear = function(r, stage) {
      const out = clear(r, stage);
      if (r && !r.training && !V.ProfessorStudio?.freePlay && !F.dailyDone() && F.daily().id === r.game) {
        this.ensure().daily = today();
        V.Life.award("daily-challenge-" + today(), 40);
        V.UI.toast("Desafio do dia cumprido: +40 moedas!");
        this.save();
      }
      return out;
    };

    // ---- Catalogue: one page, one decision per card ------------------------------------
    const groups = [["all", "Todos"], ["action", "Ação e ritmo"], ["explore", "Explorar e pensar"], ["workshops", "Oficinas"], ["african", "Brincadeiras"]];
    const text = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    H.thumb = (g) => "assets/challenges/thumbs/" + g.id + (g.kind === "legacy" ? "-oficina" : "") + ".webp?v=20261229";
    F.stars = function(g) {
      if (g.kind === "play") {
        const list = P.ensure().stageRecords[g.id] || {}, max = g.stages || 1, done = Object.values(list).filter((x) => x.completed);
        return { done: done.length, max, stars: done.length === max ? Math.min(...done.map((x) => x.stars || 1)) : 0 };
      }
      const done = g.kind === "culture" ? !!K.ensure().completed[g.id] : g.kind === "legacy" ? A.ensure().completed.some((r) => r.game === g.id) : false;
      return { done: done ? 1 : 0, max: 1, stars: done ? 3 : 0 };
    };
    F.line = function(g) {
      if (H.run(g)) return "Continuar partida";
      const s = F.stars(g);
      if (g.kind === "fish") return "Modo livre";
      if (s.done === s.max) return "Completo";
      if (g.kind === "play") return s.done ? s.done + " de " + plural(s.max, "fase", "fases") : plural(s.max, "fase", "fases");
      return g.stages ? plural(g.stages, "etapa", "etapas") : "Oficina";
    };
    H.status = (g) => F.line(g);
    H.art = (g) => `<img class="challenge-cover" src="${H.thumb(g)}" width="640" height="288" alt="" loading="lazy">`;
    H.open = function(group) {
      if (!V.state) return false;
      window.VoicesApp?.loadFeature("challenges").catch(() => {});
      if (group && groups.some((g) => g[0] === group)) this.group = group;
      this.query = "";
      const daily = F.daily(), saved = this.items().find((g) => this.run(g)), hero = saved || daily, done = F.dailyDone();
      V.UI.modal("Desafios da cidade", "Escolha um e jogue", `<button class="cf-hero" data-challenge-open="${hero.key}"><img src="${this.thumb(hero)}" alt=""><span><small>${saved ? "Continue de onde parou" : done ? "Desafio do dia · cumprido ✓" : "Desafio do dia · +40 moedas"}</small><strong>${esc(hero.title)}</strong><em>${esc(hero.text)}</em></span></button><div class="cf-tools"><nav aria-label="Tipos de desafio">${groups.map(([key, title]) => `<button data-challenge-filter="${key}">${title}</button>`).join("")}</nav><input id="challenge-search" type="search" autocomplete="off" aria-label="Procurar um desafio" placeholder="Procurar"></div><p id="challenge-count" class="visually-hidden" role="status"></p><div id="challenge-grid" class="cf-grid"></div>`, '<button id="challenge-museum" class="secondary">Museu das Brincadeiras</button><button id="challenge-close" class="primary">Voltar à cidade</button>', true);
      V.$(".modal").classList.add("challenge-catalog-modal", "cf-modal", "cf-catalog");
      V.$("#challenge-close").onclick = () => V.UI.close();
      V.$("#challenge-museum").onclick = () => V.PlayMuseum.catalog();
      V.$("#challenge-search").oninput = (e) => {
        this.query = e.target.value;
        this.render();
      };
      V.$$("[data-challenge-filter]").forEach((b) => b.onclick = () => {
        this.group = b.dataset.challengeFilter;
        this.render();
      });
      this.render();
      V.$(".cf-hero").onclick = () => this.detail(hero.key);
      V.Onboarding.ack("challenges");
      return true;
    };
    H.render = function() {
      const grid = V.$("#challenge-grid");
      if (!grid) return;
      const query = text(this.query), list = this.items().filter((g) => (query ? true : this.group === "all" || g.group === this.group) && text(g.title + " " + g.text + " " + g.tag).includes(query));
      V.$$("[data-challenge-filter]").forEach((b) => b.setAttribute("aria-pressed", String(!query && b.dataset.challengeFilter === this.group)));
      V.$("#challenge-count").textContent = plural(list.length, "desafio", "desafios");
      grid.innerHTML = list.map((g) => {
        const s = F.stars(g), running = !!this.run(g);
        return `<button class="cf-card${running ? " running" : ""}" data-challenge-open="${g.key}"><span class="cf-cover">${this.art(g)}${s.stars ? star(s.stars) : ""}</span><strong>${esc(g.title)}</strong><small>${esc(F.line(g))}</small>${s.max > 1 ? `<i class="cf-bar" style="--p:${s.done / s.max}"></i>` : ""}</button>`;
      }).join("") || '<p class="cf-empty">Nada com esse nome. Tente “moto”, “ritmo” ou “tear”.</p>';
      grid.querySelectorAll("[data-challenge-open]").forEach((b) => b.onclick = () => this.detail(b.dataset.challengeOpen));
    };
    // The detail keeps the controls other modules rely on; only repeated text goes away.
    const detail = H.detail.bind(H);
    H.detail = function(key, ...args) {
      const out = detail(key, ...args), modal = V.$(".challenge-detail-modal");
      if (!modal) return out;
      modal.classList.add("cf-modal");
      const g = this.item(key), copy = modal.querySelector(".challenge-detail > div:last-child"), game = g.kind === "play" && P.game(g.id);
      V.$("#modal-subtitle").textContent = F.line(g);
      if (copy) copy.innerHTML = `<p class="cf-lead">${esc(g.text)}</p>${game ? `<p class="cf-note">${esc(game.keys)}</p>` : ""}${F.stars(g).stars ? star(F.stars(g).stars) : ""}`;
      const summary = modal.querySelector(".challenge-options summary");
      if (summary) summary.textContent = "Fase, dificuldade e outros modos";
      const names = { normal: "Fase por fase", free: "Livre, sem fim", circuit: "Circuito de 6 etapas", training: "Treino com PIX" };
      for (const [value, name] of Object.entries(names)) {
        const input = modal.querySelector(`input[name="challenge-mode"][value="${value}"]`);
        if (input) input.nextSibling.textContent = " " + name;
      }
      const note = V.$("#challenge-mode-note");
      if (note) note.hidden = true;
      return out;
    };
  })();
});
