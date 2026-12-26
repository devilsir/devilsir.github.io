/* Registered module: player-profiles */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("player-profiles", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function playerProfiles() {
    "use strict";
    const V = window.V, S = V.Save, esc = V.escape, copy = (x) => x == null ? x : JSON.parse(JSON.stringify(x));
    const raw = { read: S.read.bind(S), write: S.write.bind(S), remove: S.remove.bind(S) }, scoped = new Set(["save", "log", "settings"]), characters = V.PlayableCharacters;
    const P = V.PlayerProfiles = {
      db: null,
      mode: "idb",
      items: [],
      activeId: null,
      cache: null,
      dirty: false,
      timer: null,
      busy: false,
      ready: null,
      baseline: null,
      preferences(value) {
        const s = copy(value || {});
        delete s.teacherPin;
        return s;
      },
      id() {
        return "p-" + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2));
      },
      request(store, method, ...args) {
        return new Promise((resolve, reject) => {
          const tx = this.db.transaction(store, method === "get" || method === "getAll" ? "readonly" : "readwrite"), q = tx.objectStore(store)[method](...args);
          let value;
          q.onsuccess = () => value = q.result;
          q.onerror = () => reject(q.error);
          tx.oncomplete = () => resolve(value);
          tx.onerror = () => reject(tx.error);
          tx.onabort = () => reject(tx.error || Error("Opera\xE7\xE3o interrompida."));
        });
      },
      async init() {
        if (this.ready) return this.ready;
        this.ready = (async () => {
          try {
            this.db = await new Promise((resolve, reject) => {
              const q = indexedDB.open("voices-player-profiles-v1", 1);
              q.onupgradeneeded = () => {
                q.result.createObjectStore("profiles", { keyPath: "id" });
                q.result.createObjectStore("progress", { keyPath: "id" });
              };
              q.onsuccess = () => resolve(q.result);
              q.onerror = () => reject(q.error);
              q.onblocked = () => reject(Error("Armazenamento ocupado."));
            });
            this.items = await this.request("profiles", "getAll");
          } catch (e) {
            this.mode = "local";
            this.items = raw.read("profiles-index-v1", []);
          }
          if (!Array.isArray(this.items)) this.items = [];
          const legacy = raw.read("save", null);
          if (S.stateValid(legacy) && !raw.read("profiles-legacy-migrated-v1", false)) {
            const meta = { id: this.id(), name: legacy.name, character: legacy.character, createdAt: legacy.savedAt || (new Date()).toISOString(), updatedAt: legacy.savedAt || (new Date()).toISOString(), level: legacy.adventure?.level || 1 };
            const state = copy(legacy);
            state.profileId = meta.id;
            await this.put(meta, { id: meta.id, save: state, settings: raw.read("settings", {}), log: raw.read("log", []) });
            raw.write("profiles-legacy-migrated-v1", true);
          }
          return this.items;
        })();
        return this.ready;
      },
      async put(meta, payload) {
        payload = { ...payload, settings: this.preferences(payload.settings) };
        if (this.mode === "idb") {
          await new Promise((resolve, reject) => {
            const tx = this.db.transaction(["profiles", "progress"], "readwrite");
            tx.objectStore("profiles").put(copy(meta));
            tx.objectStore("progress").put(copy(payload));
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
          });
        } else {
          if (!raw.write("profile-data-" + meta.id, payload)) throw Error("Sem espa\xE7o para salvar o perfil.");
          const list = this.items.filter((p) => p.id !== meta.id).concat(meta);
          if (!raw.write("profiles-index-v1", list)) throw Error("Sem espa\xE7o para salvar a lista.");
        }
        this.items = this.items.filter((p) => p.id !== meta.id).concat(copy(meta));
      },
      async payload(id) {
        return this.mode === "idb" ? this.request("progress", "get", id) : raw.read("profile-data-" + id, null);
      },
      schedule() {
        this.dirty = true;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.flush().catch((e) => this.failed(e)), 120);
      },
      async flush() {
        clearTimeout(this.timer);
        if (!this.activeId || !this.cache || !this.dirty) return true;
        const id = this.activeId, meta = this.items.find((p) => p.id === id);
        if (!meta) return false;
        const payload = copy(this.cache);
        if (payload.save) {
          meta.name = payload.save.name;
          meta.character = payload.save.character;
          meta.playerCharacters = (payload.save.playerCharacters || [payload.save.character]).slice(0, 2);
          meta.level = payload.save.adventure?.level || 1;
          meta.updatedAt = payload.save.savedAt || (new Date()).toISOString();
        }
        this.dirty = false;
        try {
          await this.put(meta, payload);
          return true;
        } catch (e) {
          this.dirty = true;
          throw e;
        }
      },
      failed(e) {
        S.available = false;
        if (!this.warned) {
          this.warned = true;
          V.UI.toast("N\xE3o foi poss\xEDvel gravar o perfil. Exporte um backup antes de fechar.");
        }
        console.warn("Profile write failed", e?.name || "storage");
      },
      async leave() {
        if (V.state && V.Game.screen === "game" && !V.ProfessorStudio?.freePlay) S.save();
        await this.flush();
        V.Playground?.detach();
        V.Playground?.callbacks.clear();
        V.Game.toTitle();
        V.state = null;
        this.activeId = null;
        this.cache = null;
      },
      // True from start-up until somebody plays or edits: the world is still exactly the baseline.
      pristine: false,
      resetWorld() {
        if (!this.baseline) return;
        if (this.pristine) {
          V.Game.adventureScenariosLoaded = false;
          return;
        }
        Object.keys(V.Cozy.layouts).forEach((k) => delete V.Cozy.layouts[k]);
        Object.assign(V.Cozy.layouts, copy(this.baseline.layouts));
        V.SceneDesign.saved = copy(this.baseline.saved);
        V.Game.adventureScenariosLoaded = false;
        V.World.init();
      },
      async enter(id) {
        if (this.busy) return false;
        this.busy = true;
        try {
          await this.leave();
          const meta = this.items.find((p) => p.id === id), payload = await this.payload(id);
          // A missing save means the adventure was restarted; an unreadable one is kept untouched.
          const restarted = !!meta && !payload?.save;
          if (!meta || !restarted && !S.stateValid(payload.save)) {
            V.UI.toast("O progresso deste perfil n\xE3o \xE9 compat\xEDvel com esta vers\xE3o do jogo.");
            return false;
          }
          this.activeId = id;
          this.cache = { id, log: [], ...copy(payload || {}) };
          V.settings = S.settings();
          S.applySettings();
          this.resetWorld();
          V.UI.close();
          if (restarted) {
            V.Game.newState({ name: meta.name, character: meta.character, cosmetic: "#27c8d8" });
            V.state.profileId = id;
            V.Game.startGame();
            V.Game.intro();
            S.save();
            await this.flush();
          } else V.Game.loadState(copy(this.cache.save));
          raw.write("profiles-last-v1", id);
          return true;
        } catch (e) {
          this.failed(e);
          V.UI.toast("N\xE3o foi poss\xEDvel abrir este perfil.");
          return false;
        } finally {
          this.busy = false;
        }
      },
      async create(name, character, state = null, settings = null, personalizedLook = null) {
        if (this.busy) return false;
        this.busy = true;
        try {
          await this.leave();
          const id = this.id(), now = (new Date()).toISOString(), meta = { id, name: name.trim().slice(0, 30), character, createdAt: now, updatedAt: now, level: state?.adventure?.level || 1 };
          this.activeId = id;
          this.cache = { id, save: null, settings: { ...V.defaultSettings, ...settings || {}, npcHomeRoutines: settings?.npcHomeRoutines === true, worldHours: settings?.worldHours === true }, log: [] };
          V.settings = S.settings();
          S.applySettings();
          this.resetWorld();
          V.UI.close();
          if (state) {
            state = copy(state);
            state.profileId = id;
            state.name = meta.name;
            state.character = character;
            this.cache.save = state;
            await this.put(meta, this.cache);
            V.Game.loadState(state);
          } else {
            this.items.push(meta);
            V.Game.newState({ name: meta.name, character, cosmetic: "#27c8d8" });
            V.state.profileId = id;
            if (settings?.playerCharacters?.includes(V.PersonalizedCharacter) && personalizedLook) {
              V.state.personalizedLooks = {
                [V.PersonalizedCharacter]: V.PersonalizedAvatar.normalized(personalizedLook)
              };
            }
            V.Game.startGame();
            V.Game.intro();
          }
          S.save();
          await this.flush();
          raw.write("profiles-last-v1", id);
          return true;
        } catch (e) {
          this.failed(e);
          V.UI.toast("N\xE3o foi poss\xEDvel criar o perfil. O progresso anterior continua guardado.");
          return false;
        } finally {
          this.busy = false;
        }
      },
      form(draft = {}) {
        let selected = draft.selected || ["nia"], personalizedLook = draft.look;
        V.UI.modal("Novo perfil", "UMA AVENTURA \xB7 AT\xC9 DOIS PERSONAGENS", `<label class="field">Nome do perfil<input id="profile-name" maxlength="30" autocomplete="off" placeholder="Seu nome ou nome da dupla"></label><label class="field">Modo de jogo<select id="profile-player-count"><option value="1">Uma pessoa</option><option value="2">Dupla \xB7 explora\xE7\xE3o e desafios com duas telas</option></select></label><p id="profile-character-help">Escolha o personagem do jogador 1.</p><div class="character-grid">${characters.map((id) => `<button class="character-card ${id === "nia" ? "selected" : ""}" data-profile-character="${id}" aria-pressed="${id === "nia"}">${V.UI.fullBody(id)}<b>${esc(V.content.characters[id].name)}</b><small data-profile-slot="${id}">${id === "nia" ? "Jogador 1 \xB7 WASD" : esc(V.content.characters[id].role)}</small></button>`).join("")}</div><p id="profile-form-feedback" role="status"></p>`, `<button id="profile-cancel" class="secondary">Meus perfis</button><button id="profile-create" class="primary">Criar e jogar</button>`);
        V.UI.paintCharacterPreviews();
        const nameField = V.$("#profile-name"), playerCount = V.$("#profile-player-count");
        nameField.value = draft.name || "";
        playerCount.value = String(draft.count || 1);
        const customize = document.createElement("button");
        customize.id = "profile-personalize";
        customize.type = "button";
        customize.className = "secondary";
        customize.textContent = "Personalizar visual";
        V.$("#profile-form-feedback").before(customize);
        customize.onclick = () => {
          const savedDraft = {name:nameField.value, count:+playerCount.value, selected:[...selected], look:personalizedLook};
          const returnToForm = () => {
            if (V.Game.screen === "title" && !V.modal) this.form(savedDraft);
          };
          V.PersonalizedAvatar.open({
            look:personalizedLook, title:"Personalize seu personagem",
            apply:look => { savedDraft.look = look; returnToForm(); },
            cancel:returnToForm
          });
        };
        const paint = () => {
          const count = +V.$("#profile-player-count").value;
          customize.hidden = !selected.includes(V.PersonalizedCharacter);
          const preview = V.$(`[data-character-preview="${V.PersonalizedCharacter}"]`);
          const image = personalizedLook && V.PersonalizedArt.frame(0, 0, personalizedLook);
          if (preview && image) {
            const ctx = preview.getContext("2d");
            ctx.clearRect(0, 0, preview.width, preview.height);
            ctx.drawImage(image, 0, 0);
          }
          const isTouchDevice = window.matchMedia?.("(pointer: coarse), (hover: none)")?.matches;
          V.$("#profile-character-help").textContent = count === 2 ? (isTouchDevice ? "Escolha dois personagens. No celular/tablet, arraste em cada tela para mover J1 e J2 (para melhor experi\xEAncia em dupla, use teclado f\xEDsico ou jogue em Uma pessoa)." : "Escolha dois personagens. A ordem de sele\xE7\xE3o define jogador 1 (WASD) e jogador 2 (setas). Clique de novo para desmarcar.") : "Escolha o personagem do jogador 1.";
          V.$$("[data-profile-character]").forEach((b) => {
            const i = selected.indexOf(b.dataset.profileCharacter);
            b.classList.toggle("selected", i >= 0);
            b.setAttribute("aria-pressed", String(i >= 0));
            b.querySelector("small").textContent = i >= 0 ? "Jogador " + (i + 1) + " \xB7 " + (i ? "\u2191 \u2190 \u2193 \u2192" : "WASD") : V.content.characters[b.dataset.profileCharacter].role;
          });
        };
        V.$("#profile-player-count").onchange = () => {
          selected = selected.slice(0, +V.$("#profile-player-count").value);
          V.$("#profile-form-feedback").textContent = "";
          paint();
        };
        V.$$("[data-profile-character]").forEach((b) => b.onclick = () => {
          const id = b.dataset.profileCharacter, count = +V.$("#profile-player-count").value;
          if (count === 1) selected = [id];
          else if (selected.includes(id)) selected = selected.filter((x) => x !== id);
          else if (selected.length < 2) selected.push(id);
          else {
            V.$("#profile-form-feedback").textContent = "Desmarque um personagem para escolher outro.";
            return;
          }
          V.$("#profile-form-feedback").textContent = "";
          paint();
        });
        V.$("#profile-cancel").onclick = () => this.panel();
        V.$("#profile-create").onclick = () => {
          const name = V.$("#profile-name").value.trim(), count = +V.$("#profile-player-count").value;
          if (!name) {
            V.$("#profile-form-feedback").textContent = "Escreva um nome para encontrar seu perfil depois.";
            V.$("#profile-name").focus();
            return;
          }
          if (selected.length !== count) {
            V.$("#profile-form-feedback").textContent = "Escolha " + count + " personagem" + (count === 2 ? "s" : "") + " para continuar.";
            return;
          }
          V.$("#profile-create").disabled = true;
          this.create(name, selected[0], null, { playerCharacters: selected, challengePlayers: count }, personalizedLook);
        };
        paint();
      },
      async panel(query = "", page = 0) {
        await this.init();
        if (V.Game.screen === "game") await this.leave();
        this.query = query;
        this.page = page;
        V.UI.modal("Meus perfis", "CADA PESSOA TEM SEU PR\xD3PRIO PROGRESSO", `<div class="profiles-heading"><p>Personagem, casa, moedas, miss\xF5es e partidas ficam separados. Voc\xEA pode criar quantos perfis precisar, sem um limite fixo do jogo.</p><button id="profiles-new" class="primary">+ Novo perfil</button></div><label class="field">Encontrar perfil<input id="profiles-search" type="search" value="${esc(query)}" placeholder="Digite o nome"></label><div id="profiles-list" class="profiles-grid"></div><div id="profiles-pages" class="row"></div><p id="profiles-status" class="note" role="status"></p>`, `<label class="secondary profiles-import">Importar perfil<input id="profiles-import" type="file" accept=".json" hidden></label><button id="profiles-title" class="secondary">Voltar ao in\xEDcio</button>`, true);
        V.$("#profiles-new").onclick = () => this.form();
        V.$("#profiles-title").onclick = () => V.UI.close();
        V.$("#profiles-search").oninput = (e) => {
          this.query = e.target.value;
          this.page = 0;
          this.paint();
        };
        V.$("#profiles-import").onchange = (e) => e.target.files[0] && this.import(e.target.files[0]);
        this.paint();
      },
      paint() {
        const q = V.Interface.normalize(this.query || ""), list = this.items.filter((p) => V.Interface.normalize(p.name).includes(q)).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))), pages = Math.max(1, Math.ceil(list.length / 8));
        this.page = V.clamp(this.page || 0, 0, pages - 1);
        V.$("#profiles-list").innerHTML = list.slice(this.page * 8, this.page * 8 + 8).map((p) => `<article class="profile-card">${V.UI.portrait(p.character, 0, 80)}<div><h3>${esc(p.name)}</h3><p>${esc(V.content.characters[p.character]?.name || p.character)} \xB7 n\xEDvel ${p.level || 1}</p><button data-profile-enter="${p.id}" class="primary">Continuar aventura</button><div class="row"><button data-profile-rename="${p.id}" class="quiet">Renomear</button><button data-profile-export="${p.id}" class="quiet">Backup</button><button data-profile-remove="${p.id}" class="quiet">Excluir</button></div></div></article>`).join("") || '<p class="note">Nenhum perfil encontrado. Crie um novo para come\xE7ar.</p>';
        V.UI.paintPortraits();
        V.$("#profiles-status").textContent = list.length + " perfil(is) \xB7 p\xE1gina " + (this.page + 1) + " de " + pages;
        V.$("#profiles-pages").innerHTML = `<button id="profiles-prev" class="secondary" ${this.page ? "" : "disabled"}>\u2190 Anterior</button><button id="profiles-next" class="secondary" ${this.page + 1 < pages ? "" : "disabled"}>Pr\xF3xima \u2192</button>`;
        V.$("#profiles-prev").onclick = () => {
          this.page--;
          this.paint();
        };
        V.$("#profiles-next").onclick = () => {
          this.page++;
          this.paint();
        };
        V.$$("[data-profile-enter]").forEach((b) => b.onclick = () => this.enter(b.dataset.profileEnter));
        V.$$("[data-profile-export]").forEach((b) => b.onclick = () => this.export(b.dataset.profileExport));
        V.$$("[data-profile-rename]").forEach((b) => b.onclick = () => this.rename(b.dataset.profileRename));
        V.$$("[data-profile-remove]").forEach((b) => b.onclick = () => this.remove(b.dataset.profileRemove));
      },
      async export(id = this.activeId) {
        if (id === this.activeId) {
          S.save();
          await this.flush();
        }
        const payload = await this.payload(id), meta = this.items.find((p) => p.id === id);
        if (!payload?.save) return;
        S.download("VOICES-" + (meta?.name || "perfil").replace(/[^\p{L}\p{N}-]+/gu, "_") + ".json", { format: "voices-save", version: 1, state: payload.save, settings: this.preferences(payload.settings) });
      },
      async import(file) {
        try {
          const obj = JSON.parse(await file.text());
          if (obj.format !== "voices-save" || !S.stateValid(obj.state)) throw Error("Formato de progresso incompat\xEDvel.");
          if (this.busy) {
            V.UI.toast("Aguarde o perfil terminar de carregar para importar o backup.");
            return false;
          }
          const created = await this.create(obj.state.name, obj.state.character, obj.state, obj.settings);
          if (created) V.UI.toast("Backup importado como um novo perfil.");
          return created;
        } catch (e) {
          V.UI.toast("N\xE3o foi poss\xEDvel importar: " + e.message);
          return false;
        }
      },
      async rename(id) {
        const meta = this.items.find((p) => p.id === id);
        if (!meta) return;
        V.UI.modal("Renomear perfil", "O personagem e o progresso continuam os mesmos.", `<label class="field">Nome<input id="profile-rename-name" value="${esc(meta.name)}" maxlength="30"></label>`, '<button id="profile-rename-save" class="primary">Salvar nome</button>');
        V.$("#profile-rename-save").onclick = async () => {
          const name = V.$("#profile-rename-name").value.trim();
          if (!name) return;
          const payload = await this.payload(id);
          meta.name = name;
          if (payload.save) payload.save.name = name;
          await this.put(meta, payload);
          this.panel();
        };
      },
      remove(id) {
        const meta = this.items.find((p) => p.id === id);
        if (!meta) return;
        V.UI.confirm("Excluir " + meta.name + "?", "Isso exclui somente este perfil e seu progresso. Os outros perfis continuam guardados.", async () => {
          if (this.mode === "idb") {
            await this.request("profiles", "delete", id);
            await this.request("progress", "delete", id);
          } else {
            raw.remove("profile-data-" + id);
            raw.write("profiles-index-v1", this.items.filter((p) => p.id !== id));
          }
          this.items = this.items.filter((p) => p.id !== id);
          this.panel();
        });
      },
      title() {
        const create = V.$("#new-game"), cont = V.$("#continue-game");
        if (create) {
          create.innerHTML = "Novo perfil <span>\uFF0B</span>";
          create.onclick = () => this.form();
        }
        if (cont) {
          cont.hidden = !this.items.length;
          cont.innerHTML = "Meus perfis <span>\u2192</span>";
          cont.onclick = () => this.panel();
        }
      }
    };
    S.read = function(key, fallback) {
      if (P.activeId && P.cache && scoped.has(key)) return copy(P.cache[key] ?? fallback);
      return raw.read(key, fallback);
    };
    S.write = function(key, value) {
      if (P.activeId && P.cache && scoped.has(key)) {
        if (V.ProfessorStudio?.freePlay) return true;
        P.cache[key] = key === "settings" ? P.preferences(value) : copy(value);
        P.schedule();
        return true;
      }
      return raw.write(key, value);
    };
    S.remove = function(key) {
      if (P.activeId && P.cache && scoped.has(key)) {
        delete P.cache[key];
        P.schedule();
        return;
      }
      return raw.remove(key);
    };
    S.exportSave = () => P.export();
    S.importSave = (file) => P.import(file);
    V.Hooks.around(V.Game, "init", "player-profiles:init:1", (init) => async function(...args) {
      await P.init();
      const result = await init(...args);
      P.baseline = { layouts: copy(V.Cozy.layouts), saved: copy(V.SceneDesign.saved || {}) };
      P.pristine = true;
      P.title();
      return result;
    });
    for (const [owner, method] of [[V.Game, "startGame"], [V.World, "load"], [V.SceneDesign, "apply"], [V.SceneEditor, "open"], [V.ProfessorStudio, "enter"], [V.Teacher, "save"]]) {
      const run = owner[method].bind(owner);
      owner[method] = function(...args) {
        P.pristine = false;
        return run(...args);
      };
    }
    V.Hooks.around(V.Game, "toTitle", "player-profiles:toTitle:1", (title) => function(...args) {
      const result = title(...args);
      P.title();
      return result;
    });
    V.Hooks.around(V.Game, "pause", "player-profiles:pause:1", (pause) => function(...args) {
      const result = pause(...args), host = V.$(".modal-body");
      if (host && !V.$("#pause-profiles")) {
        const b = document.createElement("button");
        b.id = "pause-profiles";
        b.className = "secondary";
        b.textContent = "Salvar e trocar perfil";
        b.onclick = () => P.panel();
        host.appendChild(b);
      }
      return result;
    });
    const studioExit = V.ProfessorStudio.exit.bind(V.ProfessorStudio);
    V.ProfessorStudio.exit = function(...args) {
      const result = studioExit(...args);
      this.banner(false);
      return result;
    };
    const creation = V.Game.creation.bind(V.Game);
    V.Game.creation = function() {
      return V.ProfessorStudio?.freePlay ? creation() : P.form();
    };
    window.addEventListener("beforeunload", () => {
      if (P.activeId && V.state && !V.ProfessorStudio?.freePlay) {
        S.save();
        P.flush().catch(() => {
        });
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && P.activeId) P.flush().catch((e) => P.failed(e));
    });
  })();
});
