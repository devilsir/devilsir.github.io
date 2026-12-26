/* Registered module: care-upgrade */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("care-upgrade", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, L = V.Life, P = V.Progress, H = V.Homestead, M = V.Markets, items = V.AdventureData.items, esc = V.escape, proxies = new WeakMap();
    const keys = new Set(["food", "water", "energy", "satiety", "activeSeconds", "lastPause", "sleepPlan", "careWarnings"]);
    const K = V.JourneyCare = {
      tick: 0,
      duo() {
        return !!(V.DuoWorld?.enabled() && V.DuoWorld.owner === V.state && V.DuoWorld.actors.length === 2);
      },
      owner() {
        if (V.DuoWorld?.context >= 0) return V.DuoWorld.context;
        const i = V.DuoPanels?.owner();
        return i >= 0 ? i : 0;
      },
      normalize(l) {
        for (const key of ["food", "water", "energy"]) l[key] = V.clamp(Number.isFinite(l[key]) ? l[key] : 100, 0, 100);
        l.satiety = V.clamp(Number(l.satiety) || 0, 0, 300);
        l.activeSeconds = Math.max(0, Number(l.activeSeconds) || 0);
        if (!Number.isFinite(l.lastPause)) l.lastPause = -60;
        l.careWarnings ||= {};
        return l;
      },
      step(dt) {
        const l = L.ensure(), i = this.owner(), blocked = this.duo() && (V.DuoPanels.has(i) || V.DuoSessions?.playing(i));
        if (V.Game.mode !== "explore" || V.modal || V.Dialogue.active || V.SceneEditor.active || V.MapAssets.busy || blocked || l.sleepPlan) return;
        const t = Math.min(Math.max(0, dt), 0.15), moving = V.Player.data?.moving, resting = V.Cozy.seated || V.Player.data?.pose === "sit", night = V.Environment.time() < 6 || V.Environment.time() >= 22;
        l.activeSeconds += t;
        l.satiety = Math.max(0, l.satiety - t);
        l.food = Math.max(0, l.food - t * 0.035 * (moving ? 1.35 : 1) * (l.satiety > 0 ? 0.45 : 1));
        l.water = Math.max(0, l.water - t * 0.055 * (moving ? 1.45 : 1));
        l.energy = V.clamp(l.energy + t * (resting ? 0.16 : -(moving ? 0.052 : 0.034) * (night ? 1.35 : 1)), 0, 100);
        const a = P.ensure(), s = P.stats();
        L.regen += t * 0.7 * L.recoveryMultiplier();
        if (L.regen >= 1) {
          const n = Math.floor(L.regen);
          L.regen -= n;
          a.health = Math.min(s.health, (a.health ?? s.health) + n);
        }
        for (const [key, label] of [["food", "Alimenta\xE7\xE3o baixa"], ["water", "Hidrata\xE7\xE3o baixa"], ["energy", "Descanso baixo"]]) {
          if (l[key] >= 35) delete l.careWarnings[key];
          if (l[key] < 25 && !l.careWarnings[key]) {
            l.careWarnings[key] = true;
            V.UI.toast((this.duo() ? "J" + (i + 1) + " \xB7 " : "") + label + ". Abra Cuidar da jornada.");
          }
        }
      },
      status(l) {
        return l.energy < 25 ? "Cansado \xB7 procure uma cama" : l.food < 25 ? "Hora de comer" : l.water < 25 ? "Hora de beber \xE1gua" : l.satiety > 0 ? "Alimentado \xB7 pronto para explorar" : "Pronto para explorar";
      },
      bind() {
        if (this.duo()) {
          const i = this.owner();
          V.DuoPanels.bind(V.DuoPanels.root(i), i);
        }
      },
      meters(l) {
        return `<div class="care-meters">${[["food", "Alimenta\xE7\xE3o"], ["water", "Hidrata\xE7\xE3o"], ["energy", "Descanso"]].map(([id, name]) => `<label>${name}<strong>${Math.round(l[id])}%</strong><progress max="100" value="${l[id]}" aria-label="${name}"></progress></label>`).join("")}</div>`;
      },
      panel() {
        const l = L.ensure(), a = P.ensure(), food = Object.entries(a.inventory).filter(([id, n]) => n > 0 && (items[id]?.nutrition || items[id]?.hydration)), i = this.owner();
        V.UI.modal("Cuidar da jornada", this.duo() ? "JOGADOR " + (i + 1) + " \xB7 ALIMENTA\xC7\xC3O, \xC1GUA E DESCANSO" : "ALIMENTA\xC7\xC3O \xB7 \xC1GUA \xB7 DESCANSO", `${this.meters(l)}<p class="care-status">${this.status(l)}</p><p>Velocidade de caminhada: ${Math.round(L.movementMultiplier() * 100)}%. ${this.duo() ? "A carteira e a mochila s\xE3o da dupla; alimenta\xE7\xE3o, hidrata\xE7\xE3o e descanso pertencem a cada personagem." : ""}</p><p class="note">Os n\xEDveis diminuem s\xF3 durante a explora\xE7\xE3o. Conversas, menus e desafios pausam o consumo. Refei\xE7\xF5es sustentam por mais tempo; lanches ajudam por menos tempo. Abaixo de 25%, o ritmo de caminhada e a recupera\xE7\xE3o diminuem gradualmente, sem perder vida por fome ou sede.</p><div class="market-products">${food.map(([id, n]) => `<article class="market-product">${P.icon(id, 56)}<div><h3>${esc(items[id].name)} \xD7${n}</h3>${M.effects(items[id])}<button class="primary" data-care-eat="${id}">${items[id].hydration > 20 ? "Beber" : "Comer"}</button></div></article>`).join("") || "<p>Sem comida ou bebida na mochila. Procure uma banca da feira. Os bebedouros s\xE3o gratuitos.</p>"}</div><p id="care-feedback" role="status"></p>`, '<button id="care-water" class="secondary">Encontrar \xE1gua gratuita</button><button id="care-bed" class="secondary">Encontrar cama</button><button id="care-markets" class="secondary">Encontrar mercado</button>');
        V.$$("[data-care-eat]").forEach((b) => b.onclick = () => {
          const ok = P.consume(b.dataset.careEat);
          this.panel();
          if (!ok) V.$("#care-feedback").textContent = "Voc\xEA j\xE1 est\xE1 recuperado para esse item, ou precisa abrir espa\xE7o para a garrafa vazia.";
        });
        V.$("#care-water").onclick = () => this.track("water");
        V.$("#care-bed").onclick = () => this.track("bed");
        V.$("#care-markets").onclick = () => this.track("market");
        this.bind();
      },
      track(kind) {
        const a = P.ensure(), world = V.World, here = world.current, cape = V.CapeRegion.africa(here.id);
        if (kind === "water") {
          const own = here.objects.find((o) => o.marketWater || o.household && o.scene?.family === "home" && [19, 22].includes(o.scene.prop));
          a.tracked = own ? { object: own.id, map: here.id, label: "Beber \xE1gua filtrada gratuitamente" } : { destination: cape ? "cape-market" : "market" };
        } else if (kind === "bed") {
          const own = here.objects.find((o) => H.isBed(o) && (H.owned(here.id) || here.id === "interior-horizonte-1"));
          a.tracked = own ? { object: own.id, map: here.id, label: "Descansar na cama" } : { destination: H.ensure().active || "interior-horizonte-1" };
        } else a.tracked = { destination: cape ? "cape-market" : "market" };
        V.ObjectiveGuide.invalidate();
        V.Save.save();
        V.UI.close();
        V.UI.toast(kind === "water" ? "\xC1gua gratuita marcada no guia." : kind === "bed" ? "Cama marcada no guia." : "Mercado marcado no guia.");
      },
      hoursUntilMorning() {
        return (8 - V.Environment.time() + 24) % 24 || 24;
      },
      preview(hours) {
        // Whole minutes: float residue such as 7.999999 would read as 07:00 instead of 08:00.
        const l = L.ensure(), c = P.ensure().clock, total = Math.round((c.hour + hours) * 60) / 60;
        return { hours, day: c.day + Math.floor(total / 24), hour: total % 24, energy: hours >= 7 ? 100 : Math.min(100, l.energy + hours * 14), food: Math.max(0, l.food - hours * 1.2), water: Math.max(0, l.water - hours * 1.8) };
      },
      chooseBed(o) {
        const map = V.World.current.id;
        if (!H.owned(map) && map !== "interior-horizonte-1") {
          V.UI.toast("Use a cama da sua casa ou a pousada comunit\xE1ria gratuita.");
          return false;
        }
        const l = L.ensure();
        if (l.sleepPlan) return H.sleepPanel();
        V.UI.modal("Hora de descansar", "ESCOLHA A DURA\xC7\xC3O DO SONO", `${this.meters(l)}<p>Um cochilo recupera parte do descanso. Sete horas ou mais completam o descanso. Voc\xEA acorda com um pouco menos de alimenta\xE7\xE3o e \xE1gua.</p>${this.duo() ? '<p class="note">Em dupla, s\xF3 este personagem descansa. O rel\xF3gio compartilhado continua no hor\xE1rio atual.</p>' : ""}<div class="care-sleep-options">${[[1, "Cochilo \xB7 1 hora"], [8, "Sono \xB7 8 horas"], [this.hoursUntilMorning(), "At\xE9 as 8h"]].map(([hours, label], index) => {
          const p = this.preview(hours);
          return `<button class="secondary" data-care-sleep="${hours}"><strong>${label}</strong><span>Descanso ${Math.round(p.energy)}% \xB7 alimenta\xE7\xE3o ${Math.round(p.food)}% \xB7 \xE1gua ${Math.round(p.water)}%</span><small>${this.duo() ? "Recupera\xE7\xE3o individual" : `Acordar no dia ${p.day}, ${String(Math.floor(p.hour)).padStart(2, "0")}:${String(Math.round(p.hour % 1 * 60) % 60).padStart(2, "0")}`}</small></button>`;
        }).join("")}</div>`);
        V.$$("[data-care-sleep]").forEach((b) => b.onclick = () => {
          l.sleepPlan = { ...this.preview(+b.dataset.careSleep), map, owner: this.owner(), bed: o?.id };
          V.Player.data.pose = "sleep";
          V.Player.data.poseStart = V.Engine.time;
          V.Player.data.poseUntil = V.Engine.time + 86400;
          V.Player.data.moving = false;
          V.Save.save();
          H.sleepPanel();
        });
        this.bind();
        return true;
      },
      sleepPanel() {
        const l = L.ensure(), old = H.ensure().sleep;
        if (!l.sleepPlan && old) {
          l.sleepPlan = { ...this.preview(Math.max(1, (old.targetDay - old.day) * 24 + 8 - old.hour)), map: old.map, owner: this.owner() };
          H.ensure().sleep = null;
        }
        const s = l.sleepPlan;
        if (!s) return;
        V.UI.modal("Descansando", "UM TEMPO PARA RECUPERAR AS ENERGIAS", `<div class="home-sleep"><span class="home-moon">\u263E</span><canvas data-activity-preview="sleep" width="240" height="160" aria-label="Seu personagem descansando"></canvas><p>${s.hours.toFixed(s.hours % 1 ? 1 : 0)} hora(s) de descanso</p><p>Descanso ao acordar: <strong>${Math.round(s.energy)}%</strong></p><small>${this.duo() ? "O outro jogador continua sua explora\xE7\xE3o." : "Dia " + s.day + " \xB7 " + String(Math.floor(s.hour)).padStart(2, "0") + "h"}</small></div>`, '<button id="home-wake" class="primary">Concluir descanso e acordar</button>');
        V.$("#home-wake").onclick = () => H.wake();
        V.UI.onClose = () => {
          if (l.sleepPlan) {
            l.sleepPlan = null;
            V.Player.data.poseUntil = 0;
            V.Save.save();
          }
        };
        this.bind();
      },
      wake() {
        const l = L.ensure(), s = l.sleepPlan;
        if (!s) return false;
        if (s.map !== V.World.current.id) {
          l.sleepPlan = null;
          V.Player.data.poseUntil = 0;
          return false;
        }
        const a = P.ensure(), stats = P.stats();
        l.sleepPlan = null;
        l.energy = s.energy;
        l.food = Math.max(0, l.food - s.hours * 1.2);
        l.water = Math.max(0, l.water - s.hours * 1.8);
        l.satiety = 0;
        V.Player.data.poseUntil = 0;
        if (!this.duo()) {
          a.clock.day = s.day;
          a.clock.hour = s.hour;
          a.clock.daylight = false;
          H.reconcile(true);
          V.Environment.cache.clear();
          V.Environment.hud();
        }
        a.health = Math.min(stats.health, (a.health ?? stats.health) + Math.round(s.hours * stats.health / 7));
        a.focus = Math.min(stats.focus, (a.focus ?? stats.focus) + Math.round(s.hours * stats.focus / 7));
        a.overload = Math.max(0, a.overload - s.hours * 5);
        V.UI.close();
        V.Save.save();
        L.hud();
        V.UI.toast("Descanso conclu\xEDdo. Confira a \xE1gua e a alimenta\xE7\xE3o antes de sair.");
        return true;
      },
      hud() {
        if (!V.state) return;
        const duo = this.duo();
        if (duo) {
          for (let i = 0; i < 2; i++) V.DuoWorld.withActor(i, () => {
            const scene = V.DuoWorld.root?.querySelectorAll(".duo-world-scene")[i];
            if (!scene) return;
            let b = scene.querySelector(".care-player-hud");
            if (!b) {
              b = document.createElement("button");
              b.className = "care-player-hud";
              b.onclick = () => V.DuoPanels.withOwner(i, () => this.panel());
              scene.append(b);
            }
            const l2 = L.ensure();
            b.setAttribute("aria-label", "Cuidados do jogador " + (i + 1));
            b.textContent = "Comida " + Math.ceil(l2.food) + "% \xB7 \xC1gua " + Math.ceil(l2.water) + "% \xB7 Descanso " + Math.ceil(l2.energy) + "%";
          });
          return;
        }
        const l = L.ensure(), root = V.$("#life-hud");
        if (root) {
          root.setAttribute("aria-label", "Abrir alimenta\xE7\xE3o, hidrata\xE7\xE3o, descanso e carteira");
          root.innerHTML = `<span>\u25C9 <b>${l.coins}</b></span><span>Alimenta\xE7\xE3o <b>${Math.ceil(l.food)}%</b></span><span>\xC1gua <b>${Math.ceil(l.water)}%</b></span><span>Descanso <b>${Math.ceil(l.energy)}%</b></span>`;
        }
      }
    };
    const ensure = L.ensure.bind(L);
    L.ensure = function() {
      const l = ensure();
      if (!l) return l;
      K.normalize(l);
      if (!K.duo()) return l;
      l.carePlayers = Array.isArray(l.carePlayers) ? l.carePlayers : [];
      for (let i = 0; i < 2; i++) {
        if (!l.carePlayers[i] || typeof l.carePlayers[i] !== "object") l.carePlayers[i] = { food: l.food, water: l.water, energy: l.energy };
        K.normalize(l.carePlayers[i]);
      }
      let list = proxies.get(l);
      if (!list) {
        list = [0, 1].map((i) => new Proxy(l, { get(target, key) {
          return keys.has(key) ? target.carePlayers[i][key] : target[key];
        }, set(target, key, value) {
          if (keys.has(key)) target.carePlayers[i][key] = value;
          else target[key] = value;
          return true;
        } }));
        proxies.set(l, list);
      }
      return list[K.owner()];
    };
    L.movementMultiplier = function() {
      const l = this.ensure();
      return l ? V.clamp(0.78 + 0.22 * Math.min(l.food, l.water, l.energy) / 25, 0.78, 1) : 1;
    };
    L.recoveryMultiplier = function() {
      const l = this.ensure();
      return l ? Math.min(l.food, l.water, l.energy) >= 45 ? 1 : Math.min(l.food, l.water, l.energy) >= 25 ? 0.65 : 0.2 : 1;
    };
    const diet = L.diet.bind(L);
    L.diet = function(item) {
      diet(item);
      const l = this.ensure();
      l.satiety = Math.max(l.satiety, item.satiety || 0);
      if (item.nutrition) l.energy = Math.min(100, l.energy + Math.min(5, item.nutrition / 12));
    };
    const consume = P.consume.bind(P);
    P.consume = function(id) {
      const d = items[id], a = P.ensure(), l = L.ensure();
      if (d && (d.nutrition || d.hydration) && V.Game.mode !== "combat") {
        const stats = P.stats(), careBenefit = d.nutrition && l.food < 100 || d.hydration && l.water < 100, statBenefit = d.effect === "heal" && d.power > 0 && a.health < stats.health || d.effect === "focus" && d.power > 0 && a.focus < stats.focus;
        if (!careBenefit && !statBenefit) {
          V.UI.toast("Voc\xEA j\xE1 est\xE1 recuperado para esse item. Guarde para depois.");
          return false;
        }
        if (id === "market-flask-water") {
          const bag = { ...a.inventory };
          bag[id]--;
          if (!bag[id]) delete bag[id];
          bag["market-flask"] = (bag["market-flask"] || 0) + 1;
          if (P.slots({ ...a, inventory: bag }) > 24) {
            V.UI.toast("Abra espa\xE7o para guardar a garrafa vazia.");
            return false;
          }
        }
      }
      const ok = consume(id);
      if (ok && id === "market-flask-water") {
        P.add("market-flask");
        V.Save.save();
      }
      return ok;
    };
    L.panel = () => K.panel();
    const hud = L.hud.bind(L);
    L.hud = function() {
      hud();
      if (!K.duo()) K.hud();
    };
    L.update = function(dt) {
      if (!V.state || V.Game.screen !== "game" || K.duo()) return;
      K.step(dt);
      K.tick += dt;
      if (K.tick >= 1) {
        K.tick = 0;
        this.observe();
        this.hud();
      }
    };
    L.drink = function() {
      const l = this.ensure();
      l.water = 100;
      V.Save.save();
      this.hud();
      V.UI.toast("\xC1gua filtrada gratuita \xB7 hidrata\xE7\xE3o completa.");
    };
    const furniture = L.furniture.bind(L);
    L.furniture = function(o) {
      if (o?.scene?.family === "home" && [19, 22].includes(o.scene.prop)) return M.water();
      return furniture(o);
    };
    H.sleep = (o) => K.chooseBed(o);
    H.sleepPanel = () => K.sleepPanel();
    H.wake = () => K.wake();
    P.rest = function() {
      if (V.Game.mode === "combat") return;
      const l = L.ensure();
      if (l.activeSeconds - l.lastPause < 60) {
        V.UI.toast("Voc\xEA fez uma pausa h\xE1 pouco. Sente para recuperar aos poucos ou procure uma cama.");
        return false;
      }
      l.lastPause = l.activeSeconds;
      l.energy = Math.max(l.energy, Math.min(85, l.energy + 8));
      const a = P.ensure(), s = P.stats();
      a.health = Math.min(s.health, (a.health ?? s.health) + 12);
      a.focus = Math.min(s.focus, (a.focus ?? s.focus) + 10);
      a.overload = Math.max(0, a.overload - 10);
      V.Save.save();
      V.UI.toast("Pausa curta \xB7 um pouco de descanso, vida e foco recuperados.");
      return true;
    };
    for (const [id, satiety] of [["fruit", 40], ["sandwich", 90], ["meal", 180]]) items[id].satiety = satiety;
    V.Hooks.around(V.Game, "startGame", "care-upgrade:startGame:1", (start) => function(...args) {
      const result = start(...args), state = V.state;
      queueMicrotask(() => {
        if (V.state !== state || V.Game.screen !== "game") return;
        if (K.duo()) {
          for (let i = 0; i < 2; i++) V.DuoPanels.withOwner(i, () => {
            if (L.ensure().sleepPlan) H.sleepPanel();
          });
        } else if (L.ensure().sleepPlan) H.sleepPanel();
      });
      return result;
    });
    // Run after both world updates commit their cameras and entry fades. Switching
    // actors inside the native update would restore an earlier transition value.
    V.Hooks.around(V.Game, "update", "care-upgrade:update:1", (nextHook) => function(dt) {
      const result = nextHook(dt);
      if (V.state && V.Game.screen === "game" && K.duo() && V.DuoWorld.context < 0) {
        for (let i = 0; i < 2; i++) V.DuoWorld.withActor(i, () => K.step(dt));
        K.tick += dt;
        if (K.tick >= 1) {
          K.tick = 0;
          L.observe();
          K.hud();
        }
      }
      return result;
    });
  })();
});
