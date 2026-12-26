/* Registered module: adventure-navigation */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("adventure-navigation", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, T = 48, esc = V.escape;
    const N = V.ObjectiveGuide = {
      path: [],
      timer: 0,
      grids: new Map(),
      reason: "",
      target: null,
      invalidate() {
        this.grids.clear();
        this.signature = "";
        this.timer = 0;
        V.WorldAtlas?.invalidate();
      },
      edges(id, locked = false) {
        const m = V.World.maps[id];
        if (!m) return [];
        const out = [];
        for (const o of m.objects) {
          let to = null, allowed = true, reason = "";
          if (o.type === "room-door") {
            to = o.door.to?.map;
            allowed = V.Rooms.allowed(o.door) && !!to;
            reason = "Porta trancada ou condi\xE7\xE3o narrativa pendente.";
          } else if (o.type === "portal") {
            to = "chapter-" + o.chapter;
            allowed = !!V.state?.flags.prologueDone && V.Quests.isUnlocked(o.chapter);
            reason = "Conclua a investiga\xE7\xE3o anterior e a primeira vig\xEDlia.";
          } else if (o.type === "fragment-site" && o.to) {
            to = o.to;
            allowed = o.site !== "entry" || !!V.state?.flags?.prologueDone;
            reason = "Conclua a Primeira Vig\xEDlia.";
          } else if (o.type === "infinity-trail" && o.to) {
            to = o.to;
            allowed = !!V.state?.flags?.prologueDone;
            reason = "Conclua a Primeira Vig\xEDlia.";
          } else if (["door", "travel", "exit"].includes(o.type)) to = o.to || "hub";
          if (!to || !V.World.maps[to]) continue;
          const cfg = m.design.life?.connections?.[o.id];
          if (cfg?.disabled) continue;
          if (cfg?.locked) {
            allowed = false;
            reason = "A conex\xE3o est\xE1 trancada.";
          }
          if (cfg?.conditions?.chapter && !V.state.completed.includes(cfg.conditions.chapter)) {
            allowed = false;
            reason = "O acesso depende de um cap\xEDtulo anterior.";
          }
          if (cfg?.conditions?.flag && !V.state.flags[cfg.conditions.flag]) {
            allowed = false;
            reason = "Esta entrada aguarda uma condi\xE7\xE3o da hist\xF3ria.";
          }
          if (allowed || locked) out.push({ from: id, to, object: o, allowed, reason });
        }
        return out;
      },
      mapRoute(from, to, includeLocked = false) {
        const queue = [{ id: from, path: [] }], seen = new Set([from]);
        for (let i = 0; i < queue.length; i++) {
          const n = queue[i];
          if (n.id === to) return n.path;
          for (const e of this.edges(n.id, includeLocked)) {
            if (!seen.has(e.to)) {
              seen.add(e.to);
              queue.push({ id: e.to, path: n.path.concat(e) });
            }
          }
        }
        return null;
      },
      find(id, map) {
        if (id === "zambeto-first" || id?.startsWith("zambeto-companion-")) return V.Story.guardianTarget();
        const maps = map ? [V.World.maps[map]] : Object.values(V.World.maps);
        for (const m of maps) {
          const o = m?.objects.find((o2) => o2.id === id);
          if (o) return { map: m.id, object: o };
        }
        return null;
      },
      main(chapter = null) {
        const a = V.Progress.ensure();
        if (!a) return null;
        const opening = V.Story?.objective();
        if (opening) return opening;
        const id = chapter || a.tracked?.chapter || V.content.chapters.find((c2) => !V.state.completed.includes(c2.id) && V.Quests.isUnlocked(c2.id))?.id || 6, c = V.content.chapters[id - 1];
        if (!c) return null;
        let found;
        for (const clue of c.clues) if (!V.state.evidence.includes(clue.id)) {
          found = this.find(clue.id);
          if (found) return { ...found, key: "clue-" + clue.id, label: "Investigar: " + clue.title, chapter: id };
        }
        for (let i = 0; i < c.npcs.length; i++) {
          const key = "npc-" + id + "-" + i;
          if (!V.state.talked.includes(key)) {
            found = this.find(key);
            if (found) return { ...found, key: "talk-" + key, label: "Conversar com " + c.npcs[i].name, chapter: id };
          }
        }
        const traces = a.story.traces[id] || [];
        for (let i = 0; i < 3; i++) if (!traces.includes(i)) {
          found = this.find("rasura-" + id + "-" + i);
          if (found) return { ...found, key: "trace-" + id + "-" + i, label: "Comparar fontes: " + V.AdventureData.cases[id - 1].traces[i][0], chapter: id };
        }
        if (!a.story.interpreted.includes(id)) {
          found = this.find("rasura-" + id + "-0");
          if (found) return { ...found, key: "interpret-" + id, label: "Relacionar as evid\xEAncias no Histori\xF3grafo", chapter: id, openDevice: true };
        }
        if (!V.state.minis.includes(id)) {
          found = this.find("station-" + id);
          if (found) return { ...found, key: "station-" + id, label: "Restaurar o sistema com a equipe", chapter: id };
        }
        if (!V.state.completed.includes(id)) {
          found = this.find("boss-" + id);
          if (found) return { ...found, key: "boss-" + id, label: "Resolver: " + c.boss.name, chapter: id };
        }
        const next = V.content.chapters.find((c2) => !V.state.completed.includes(c2.id) && V.Quests.isUnlocked(c2.id));
        if (next && next.id !== id) return this.main(next.id);
        return { map: "museum", object: V.World.maps.museum.objects.find((o) => o.id === "archive-epilogue"), key: "epilogue", label: "Revisitar o arquivo e conversar sobre o futuro" };
      },
      objective() {
        const a = V.Progress.ensure();
        if (a?.tracked?.destination) {
          const map = V.World.maps[a.tracked.destination];
          if (map) {
            if (map === V.World.current) {
              a.tracked = null;
              return this.main();
            }
            const object = map.objects.find((o) => ["exit", "travel", "door", "portal"].includes(o.type)) || { id: "destination", x: map.width * 24, y: map.height * 24 };
            return { map: map.id, object, key: "destination-" + map.id, label: "Seguir at\xE9 " + map.name.split(" \xB7 ")[0] };
          }
        }
        if (a?.tracked?.object) {
          const found = this.find(a.tracked.object, a.tracked.map);
          if (found) return { ...found, key: "custom-" + a.tracked.object, label: a.tracked.object === "zambeto-first" || a.tracked.object.startsWith("zambeto-companion-") ? found.object.id === "historiograph-awakening" ? "Examinar os nomes apagados antes do encontro com Zambeto" : a.story.met ? "Conversar com Zambeto" + (found.object.first ? " no p\xE1tio" : "") : "Encontrar Zambeto no p\xE1tio \xB7 aguarde at\xE9 as 19h se necess\xE1rio" : a.tracked.label || found.object.label };
        }
        return this.main();
      },
      track(chapter = null, object = null, map = null) {
        const a = V.Progress.ensure();
        if (!a) return;
        a.tracked = object ? { object, map } : chapter ? { chapter } : null;
        this.signature = "";
        this.timer = 0;
        V.Save.save();
        V.UI.toast("Objetivo rastreado. O caminho segue passagens acess\xEDveis.");
      },
      clear(m, x, y, r = 12) {
        return !V.Living.blocked(m, x, y, r);
      },
      line(m, a, b, people = []) {
        const steps = Math.max(1, Math.ceil(V.dist(a, b) / 7));
        for (let i = 0; i <= steps; i++) {
          const x = a.x + (b.x - a.x) * i / steps, y = a.y + (b.y - a.y) * i / steps;
          if (!this.clear(m, x, y) || people.some((o) => Math.hypot(x - o.x, y - o.y) < 24)) return false;
        }
        return true;
      },
      grid(m) {
        const key = m.id + ":" + (m.geometryRevision || 0) + ":" + (V.SceneDesign.revision || 0), old = this.grids.get(key);
        if (old) return old;
        const step = 24, width = Math.ceil(m.width * T / step), height = Math.ceil(m.height * T / step), cells = new Uint8Array(width * height);
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) cells[y * width + x] = this.clear(m, x * step + 12, y * step + 12) ? 1 : 0;
        const g = { step, width, height, cells };
        this.grids.set(key, g);
        return g;
      },
      interactionClear(m, p, o) {
        const endpoint = o.type === "room-door" ? { x: o.x + o.door.normal.x * 18, y: o.y + o.door.normal.y * 18 } : o;
        const steps = Math.max(1, Math.ceil(V.dist(p, endpoint) / 8));
        for (let i = 1; i <= steps; i++) {
          const x = p.x + (endpoint.x - p.x) * i / steps, y = p.y + (endpoint.y - p.y) * i / steps;
          if (V.Architecture.blocked(m, x, y, 1) || V.Rooms.blocked(m, x, y, 1, o.type === "room-door" ? o.door : null)) return false;
          if (m.solids.some((s) => s.owner !== "host-" + o.id && s.owner !== o.scene?.hostDecor && x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h)) return false;
        }
        return true;
      },
      calculate(m, start, target, dynamic = true) {
        if (!target) return [];
        const g = this.grid(m), { step, width, height } = g, people = dynamic && !V.Homestead?.commuting ? m.objects.filter((o) => V.Cozy.person(o) && o !== target) : [], cells = g.cells.slice();
        for (const o of people) {
          const cx = Math.floor(o.x / step), cy = Math.floor(o.y / step);
          for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (x >= 0 && y >= 0 && x < width && y < height && Math.hypot(x * step + 12 - o.x, y * step + 12 - o.y) < 26) cells[y * width + x] = 0;
        }
        const candidates = [];
        let origin = -1, nearest = Infinity;
        for (let y = Math.max(0, Math.floor(start.y / step) - 2); y <= Math.min(height - 1, Math.floor(start.y / step) + 2); y++) for (let x = Math.max(0, Math.floor(start.x / step) - 2); x <= Math.min(width - 1, Math.floor(start.x / step) + 2); x++) {
          const i2 = y * width + x, p = { x: x * step + 12, y: y * step + 12 }, d = V.dist(p, start);
          if (cells[i2] && d < nearest && this.line(m, start, p, people)) {
            origin = i2;
            nearest = d;
          }
        }
        if (origin < 0) return [];
        const goal = new Set(), range = Math.min(60, (target.interactionRange || 80) - 14);
        const tx = Math.floor(target.x / step), ty = Math.floor(target.y / step);
        for (let y = Math.max(0, ty - 4); y <= Math.min(height - 1, ty + 4); y++) for (let x = Math.max(0, tx - 4); x <= Math.min(width - 1, tx + 4); x++) {
          const i2 = y * width + x, p = { x: x * step + 12, y: y * step + 12 };
          if (cells[i2] && V.dist(p, target) <= range && this.interactionClear(m, p, target)) goal.add(i2);
        }
        if (!goal.size) return [];
        const parent = new Int32Array(cells.length);
        parent.fill(-2);
        parent[origin] = -1;
        const queue = new Int32Array(cells.length);
        queue[0] = origin;
        let len = 1, end = -1;
        for (let cursor = 0; cursor < len; cursor++) {
          const i2 = queue[cursor];
          if (goal.has(i2)) {
            end = i2;
            break;
          }
          const x = i2 % width, y = Math.floor(i2 / width);
          for (const [nx, ny] of [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]]) {
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const j = ny * width + nx;
            if (cells[j] && parent[j] === -2 && this.line(m, { x: x * step + 12, y: y * step + 12 }, { x: nx * step + 12, y: ny * step + 12 }, people)) {
              parent[j] = i2;
              queue[len++] = j;
            }
          }
        }
        if (end < 0) return [];
        const points = [];
        for (let i2 = end; i2 >= 0; i2 = parent[i2]) points.push({ x: i2 % width * step + 12, y: Math.floor(i2 / width) * step + 12 });
        points.reverse();
        points.unshift({ x: start.x, y: start.y });
        const out = [points[0]];
        let i = 0;
        while (i < points.length - 1) {
          let next = Math.min(points.length - 1, i + 12);
          while (next > i + 1 && !this.line(m, points[i], points[next], people)) next--;
          out.push(points[next]);
          i = next;
        }
        return out;
      },
      update(dt) {
        if (!V.state || !V.World.current || V.Game.mode !== "explore" || V.SceneEditor.active) return;
        this.timer -= dt;
        if (this.timer > 0) return;
        this.timer = 1.2;
        const a = V.Progress.ensure(), objective = this.objective(), m = V.World.current;
        if (!objective?.object) {
          this.path = [];
          this.nextObject = null;
          this.reason = "Investigue os registros dispon\xEDveis no di\xE1rio.";
          return;
        }
        let target = objective.object, label = objective.label;
        this.crossMap = null;
        if (objective.map !== m.id) {
          const route = this.mapRoute(m.id, objective.map);
          if (!route?.length) {
            this.path = [];
            this.nextObject = null;
            const locked = this.mapRoute(m.id, objective.map, true)?.find((e) => !e.allowed);
            this.reason = locked?.reason || "N\xE3o h\xE1 uma conex\xE3o acess\xEDvel. Confira as portas no atlas.";
            this.target = objective;
            return;
          }
          target = route[0].object;
          this.crossMap = route[0].to;
          label = "Seguir para " + V.World.maps[this.crossMap].name.split(" \xB7 ")[0] + " \xB7 " + label;
        }
        const sig = [objective.key, m.id, m.geometryRevision, Math.floor(V.Player.data.x / 24), Math.floor(V.Player.data.y / 24), Math.floor(target.x / 24), Math.floor(target.y / 24)].join("|");
        const people = V.Homestead?.commuting ? [] : m.objects.filter((o) => V.Cozy.person(o) && o !== target), blocked = this.path.length > 1 && !this.line(m, V.Player.data, this.path[1], people), retry = V.Engine.time >= (this.retryAt || 0);
        if (sig !== this.signature || retry && (!this.path.length || blocked)) {
          this.path = this.calculate(m, V.Player.data, target);
          this.signature = sig;
          this.retryAt = V.Engine.time + (this.path.length ? 0.45 : 1.2);
        }
        this.reason = this.path.length ? label : V.dist(V.Player.data, target) < (target.interactionRange || 80) ? "Objetivo pr\xF3ximo \xB7 pressione E para interagir." : "O caminho est\xE1 ocupado. A rota tenta novamente; confira o atlas.";
        this.target = objective;
        this.nextObject = target;
        let el = V.$("#adv-route-info");
        if (!el) {
          el = document.createElement("button");
          el.id = "adv-route-info";
          el.className = "adv-route-info";
          el.onclick = () => this.panel();
        }
        const hud = V.$(".mission-hud");
        if (hud && el.parentElement !== hud) hud.appendChild(el);
        // The panel above already states the objective; keep only the next step here.
        const shown = V.$("#mission-objective")?.textContent, repeated = " \xB7 " + shown;
        const step = shown && this.reason.endsWith(repeated) ? this.reason.slice(0, -repeated.length) : this.reason;
        el.textContent = (a.routeEnabled ? "\u25C7 " : "") + step;
        el.hidden = V.Game.mode !== "explore" || step === shown;
      },
      targetRenderer(o, m) {
        const people = V.Cozy?.person?.(o), scene = !!o.scene;
        if (["npc", "portal", "boss", "clue", "station", "side", "terminal", "sign", "bonus", "exit"].includes(o.type) && !scene && !people) return V.World.drawObject?.bind(V.World);
        return V.Cozy.drawObject?.bind(V.Cozy) || V.World.drawObject?.bind(V.World);
      },
      targetSignature(o, m) {
        return [m?.id || "", o.id || "", o.type || "", o.character || "", o.prop ?? "", o.scene?.family || "", o.scene?.prop ?? "", o.scene?.size ?? "", o.visualScale ?? "", o.visualRotation ?? "", o.coastAnimal ?? "", o.species ?? "", o.faithRepresentation ?? "", o.household ? 1 : 0, o.dir || 0, o.walking ? o.frame || 0 : 0, o.action || "", V.settings.reducedMotion ? 0 : Math.floor((V.Engine.time || 0) * 4) % 4].join("|");
      },
      // Composite an outer alpha ring. No pixel readback is needed, including file://
      // and images that make a canvas origin-unclean. Transparent margins stay empty.
      targetOutline(o, m) {
        this._targetOutlines ||= new Map();
        const signature = this.targetSignature(o, m), cached = this._targetOutlines.get(signature);
        if (cached) return cached;
        const draw = this.targetRenderer(o, m);
        if (!draw) return null;
        const size = Math.max(256, Math.min(768, Math.ceil((o.scene?.size || 1) * 96 + 192))), anchorX = Math.floor(size / 2), anchorY = Math.floor(size * 0.7);
        const sprite = document.createElement("canvas");
        sprite.width = sprite.height = size;
        const actual = sprite.getContext("2d");
        actual.imageSmoothingEnabled = false;
        let images = 0;
        const geometry = new Set(["fill", "stroke", "fillRect", "strokeRect", "fillText", "strokeText"]);
        const context = new Proxy(actual, {
          get(target, key) {
            if (geometry.has(key)) return () => {
            };
            if (key === "drawImage") return (...args) => {
              images++;
              target.drawImage(...args);
            };
            const value = Reflect.get(target, key, target);
            return typeof value === "function" ? value.bind(target) : value;
          },
          set(target, key, value) {
            return Reflect.set(target, key, value, target);
          }
        });
        const clone = Object.assign(Object.create(Object.getPrototypeOf(o) || Object.prototype), o, { x: anchorX, y: anchorY, chatSpeaking: false, iconTime: 0 });
        const previousNearest = V.World.nearest, previousPlayer = V.Player?.data ? { ...V.Player.data } : null, originalMarker = V.Living?.marker;
        const paint = (ctx2) => draw(ctx2, clone, { x: 0, y: 0 }, { accent: "#d8c286" });
        try {
          V.World.nearest = null;
          if (V.Player?.data) {
            V.Player.data.x = -9999;
            V.Player.data.y = -9999;
          }
          if (originalMarker) V.Living.marker = () => {
          };
          paint(context);
          if (!images && (V.Cozy.person(o) || ["cooking-npc", "nature-ranger", "place-life", "campus-spectator"].includes(o.type))) return null;
          if (!images) {
            // Geometric objects (for example an untextured door) still have a silhouette.
            actual.clearRect(0, 0, size, size);
            const plain = new Proxy(actual, { get(target, key) {
              if (key === "fillText" || key === "strokeText") return () => {
              };
              const value = Reflect.get(target, key, target);
              return typeof value === "function" ? value.bind(target) : value;
            }, set(target, key, value) {
              return Reflect.set(target, key, value, target);
            } });
            paint(plain);
          }
        } catch (_error) {
          return null;
        } finally {
          if (originalMarker) V.Living.marker = originalMarker;
          if (previousPlayer && V.Player?.data) Object.assign(V.Player.data, previousPlayer);
          V.World.nearest = previousNearest;
        }
        // Saturate the silhouette before subtraction: old partially transparent art
        // otherwise leaves a colored fill across the NPC or sign. Self-compositing
        // doubles alpha coverage each pass and requires no origin-sensitive readback.
        actual.save();
        actual.globalAlpha = 1;
        actual.globalCompositeOperation = "source-over";
        actual.shadowBlur = 0;
        actual.filter = "none";
        for (let i = 0; i < 11; i++) actual.drawImage(sprite, 0, 0);
        actual.restore();
        const ring = document.createElement("canvas");
        ring.width = ring.height = size;
        const ctx = ring.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        const radius = 3;
        for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) if (x * x + y * y <= radius * radius) ctx.drawImage(sprite, x, y);
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(sprite, 0, 0);
        ctx.drawImage(sprite, 0, 0);
        ctx.drawImage(sprite, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        const outline = { mask: ring, x: -anchorX, y: -anchorY, size };
        this._targetOutlines.set(signature, outline);
        if (this._targetOutlines.size > 32) this._targetOutlines.delete(this._targetOutlines.keys().next().value);
        return outline;
      },
      drawTarget(ctx, cam) {
        const progress = V.Progress.ensure(), o = this.nextObject, m = V.World.current;
        if (!progress?.routeEnabled || !o || !m || !m.objects.includes(o) || V.SceneEditor.active || V.Game.mode !== "explore" || V.Story?.visible?.(o) === false) return;
        const outline = this.targetOutline(o, m);
        if (!outline) return;
        const { size } = outline, x = Math.round(o.x - cam.x + outline.x), y = Math.round(o.y - cam.y + outline.y);
        if (x + size < 0 || x > ctx.canvas.width || y + size < 0 || y > ctx.canvas.height) return;
        const layer = this._outlineColorCanvas ||= document.createElement("canvas");
        if (layer.width !== size || layer.height !== size) {
          layer.width = layer.height = size;
        }
        const color = layer.getContext("2d");
        color.clearRect(0, 0, size, size);
        color.globalCompositeOperation = "source-over";
        color.drawImage(outline.mask, 0, 0);
        color.globalCompositeOperation = "source-in";
        const speed = V.settings.reducedMotion ? 0 : (V.Engine.time || 0) * Math.PI * 0.8, colors = ["#ff305f", "#ffdc42", "#48ff8a", "#39d9ff", "#7258ff", "#ff4fe1", "#ff305f"];
        const gradient = color.createConicGradient?.(speed, size / 2, size * 0.6) || color.createLinearGradient(0, 0, size, size);
        colors.forEach((value, i) => gradient.addColorStop(i / (colors.length - 1), value));
        color.fillStyle = gradient;
        color.fillRect(0, 0, size, size);
        color.globalCompositeOperation = "source-over";
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
        ctx.drawImage(layer, x, y);
        ctx.restore();
      },
      draw(ctx, cam) {
        const a = V.Progress.ensure();
        if (!a?.routeEnabled || this.path.length < 2) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0.68, Math.min(1, (a.routeOpacity || 0.8) + 0.08));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.setLineDash(a.routePattern ? [14, 12] : [10, 12]);
        ctx.beginPath();
        this.path.forEach((p, i) => i ? ctx.lineTo(p.x - cam.x, p.y - cam.y) : ctx.moveTo(p.x - cam.x, p.y - cam.y));
        ctx.lineWidth = 9;
        ctx.strokeStyle = "#153b34";
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#e2fff2";
        ctx.shadowColor = "#8affcb";
        ctx.shadowBlur = V.settings.reducedMotion ? 4 : 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#51f4a7";
        ctx.stroke();
        ctx.setLineDash([]);
        // Place compact arrowheads at global spacing, keeping clear of corners.
        // Their silhouette is separate from the dashed body; arrows never stack.
        let travelled = 0, nextArrow = 90;
        for (let i = 1; i < this.path.length; i++) {
          const from = this.path[i - 1], to = this.path[i], len = V.dist(from, to);
          if (len < 0.01) continue;
          while (nextArrow <= travelled + len) {
            const offset = nextArrow - travelled;
            nextArrow += 125;
            if (offset < 30 || offset > len - 30) continue;
            const t = offset / len, x = from.x + (to.x - from.x) * t - cam.x, y = from.y + (to.y - from.y) * t - cam.y, angle = Math.atan2(to.y - from.y, to.x - from.x);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(12, 0);
            ctx.lineTo(-7, -8);
            ctx.lineTo(-4, 0);
            ctx.lineTo(-7, 8);
            ctx.closePath();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#17423a";
            ctx.fillStyle = "#e8fff2";
            ctx.stroke();
            ctx.fill();
            ctx.restore();
          }
          travelled += len;
        }
        ctx.restore();
      },
      panel() {
        const a = V.Progress.ensure(), o = this.objective();
        V.UI.modal("Rastrear objetivo", o?.label || "Escolha uma miss\xE3o", `<p>${esc(this.reason || "O guia calcula caminhos pelas entradas reais do mundo.")}</p><label class="toggle"><input id="guide-toggle" type="checkbox" ${a.routeEnabled ? "checked" : ""}>Mostrar caminho no ch\xE3o</label><label class="toggle"><input id="guide-pattern" type="checkbox" ${a.routePattern ? "checked" : ""}>Tra\xE7os e setas \xB7 alternativa \xE0 cor verde</label><label class="field">Visibilidade<input id="guide-opacity" type="range" min=".3" max="1" step=".1" value="${a.routeOpacity}"></label><div class="row"><button id="guide-default" class="secondary">Retomar miss\xE3o principal</button><button id="guide-atlas" class="secondary">Ver no atlas</button>${o?.openDevice ? '<button id="guide-device" class="primary">Comparar evid\xEAncias</button>' : ""}</div>`, `<button id="guide-save" class="primary">Aplicar</button>`);
        V.$("#guide-save").onclick = () => {
          a.routeEnabled = V.$("#guide-toggle").checked;
          a.routePattern = V.$("#guide-pattern").checked;
          a.routeOpacity = +V.$("#guide-opacity").value;
          V.Save.save();
          V.UI.close();
        };
        V.$("#guide-default").onclick = () => {
          this.track();
          V.UI.close();
        };
        V.$("#guide-atlas").onclick = () => V.WorldAtlas.open();
        V.$("#guide-device")?.addEventListener("click", () => V.Story.case(o.chapter));
      }
    };
    const Atlas = V.WorldAtlas = {
      zoom: 0.68,
      pan: { x: 0, y: 0 },
      view: "world",
      selected: null,
      cache: new Map(),
      invalidate() {
        this.cache.clear();
      },
      positions() {
        const known = { ...V.AdventureData.atlas };
        let i = 0;
        for (const id of Object.keys(V.World.maps)) if (!known[id]) {
          const parent = N.edges(id, true)[0]?.to, at = known[parent] || [700, 500];
          known[id] = [at[0] + 80 + i % 3 * 90, at[1] + 80 + Math.floor(i++ / 3) * 90];
        }
        return known;
      },
      open(view = "world", selected = V.World.current?.id) {
        if (!V.state || V.Game.mode !== "explore") {
          V.Game.pause();
          return;
        }
        this.view = view;
        this.selected = selected || "hub";
        V.UI.modal("Atlas de New Harmony", "GEOGRAFIA FICCIONAL \xB7 CAMINHOS E MEM\xD3RIAS", `<nav class="tabs">${[["world", "Mundo"], ["region", "Regi\xE3o"], ["local", "Lugar"]].map(([id, n]) => `<button data-atlas-view="${id}" class="${view === id ? "active" : ""}">${n}</button>`).join("")}<button id="atlas-track" class="secondary">Rastrear objetivo</button></nav><div class="adv-atlas"><canvas id="adv-atlas-canvas" width="1100" height="650" aria-label="Atlas interativo. Arraste para mover, use a roda ou os bot\xF5es para ampliar."></canvas><div class="adv-atlas-controls"><button id="atlas-minus" aria-label="Diminuir zoom">\u2212</button><button id="atlas-fit">Enquadrar</button><button id="atlas-plus" aria-label="Ampliar zoom">+</button></div></div><div class="adv-atlas-detail" id="adv-atlas-detail"></div><p class="note">\u25CF Voc\xEA est\xE1 aqui \xB7 \u25C7 Miss\xE3o rastreada \xB7 \u2713 Regi\xE3o restaurada \xB7 Linha cont\xEDnua: passagem acess\xEDvel \xB7 Linha pontilhada: condi\xE7\xE3o pendente. Clique num lugar para examinar suas conex\xF5es. Viagens r\xE1pidas s\xE3o liberadas apenas ap\xF3s uma regi\xE3o ser restaurada.</p>`, "", true);
        V.$$("[data-atlas-view]").forEach((b) => b.onclick = () => this.open(b.dataset.atlasView, this.selected));
        V.$("#atlas-track").onclick = () => N.panel();
        V.$("#atlas-plus").onclick = () => this.zoomAt(1.25);
        V.$("#atlas-minus").onclick = () => this.zoomAt(0.8);
        V.$("#atlas-fit").onclick = () => this.fit();
        const canvas = V.$("#adv-atlas-canvas");
        let drag = null;
        canvas.onpointerdown = (e) => {
          canvas.setPointerCapture(e.pointerId);
          drag = { x: e.clientX, y: e.clientY, pan: { ...this.pan }, moved: false };
        };
        canvas.onpointermove = (e) => {
          if (!drag) return;
          const rect = canvas.getBoundingClientRect(), dx = (e.clientX - drag.x) * canvas.width / rect.width, dy = (e.clientY - drag.y) * canvas.height / rect.height;
          if (Math.hypot(dx, dy) > 4) drag.moved = true;
          this.pan = { x: drag.pan.x + dx, y: drag.pan.y + dy };
          this.draw();
        };
        canvas.onpointerup = (e) => {
          if (drag && !drag.moved) this.hit(e);
          drag = null;
        };
        canvas.onpointercancel = () => drag = null;
        canvas.onwheel = (e) => {
          e.preventDefault();
          this.zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12);
        };
        this.fit();
        this.details();
      },
      fit() {
        const c = V.$("#adv-atlas-canvas");
        if (!c) return;
        let bounds;
        if (this.view === "local") {
          const m = V.World.maps[this.selected];
          bounds = { left: 0, top: 0, right: m.width * T * 0.6, bottom: m.height * T * 0.6 };
        } else {
          const positions = this.positions(), ids = this.view === "region" ? [this.selected, ...N.edges(this.selected, true).map((e) => e.to)] : Object.keys(V.World.maps), points = ids.map((id) => positions[id]).filter(Boolean);
          bounds = { left: Math.min(...points.map((p) => p[0])) - 130, top: Math.min(...points.map((p) => p[1])) - 90, right: Math.max(...points.map((p) => p[0])) + 130, bottom: Math.max(...points.map((p) => p[1])) + 90 };
        }
        this.zoom = V.clamp(Math.min((c.width - 100) / (bounds.right - bounds.left), (c.height - 130) / (bounds.bottom - bounds.top)), 0.2, 1.5);
        this.pan = { x: c.width / 2 - (bounds.left + bounds.right) / 2 * this.zoom, y: c.height / 2 + 15 - (bounds.top + bounds.bottom) / 2 * this.zoom };
        this.draw();
      },
      zoomAt(factor) {
        const c = V.$("#adv-atlas-canvas");
        if (!c) return;
        const x = (c.width / 2 - this.pan.x) / this.zoom, y = (c.height / 2 - this.pan.y) / this.zoom;
        this.zoom = V.clamp(this.zoom * factor, 0.2, 2.5);
        this.pan = { x: c.width / 2 - x * this.zoom, y: c.height / 2 - y * this.zoom };
        this.draw();
      },
      draw() {
        const c = V.$("#adv-atlas-canvas");
        if (!c) return;
        const ctx = c.getContext("2d"), a = V.Progress.ensure(), positions = this.positions();
        ctx.imageSmoothingEnabled = false;
        const paper = V.Assets.images["atlas-paper"];
        if (paper) ctx.drawImage(paper, 0, 0, c.width, c.height);
        else {
          ctx.fillStyle = "#d9c69e";
          ctx.fillRect(0, 0, c.width, c.height);
        }
        ctx.save();
        ctx.translate(this.pan.x, this.pan.y);
        ctx.scale(this.zoom, this.zoom);
        if (this.view === "local") {
          const m = V.World.maps[this.selected];
          V.Atlas.paintCanvasLocal?.(ctx, m);
          const snap = V.Atlas.snapshot(m);
          ctx.drawImage(snap, 0, 0, m.width * T * 0.6, m.height * T * 0.6);
          ctx.strokeStyle = "#473d2e";
          ctx.lineWidth = 3;
          for (const wall of m.archWalls || []) {
            ctx.beginPath();
            ctx.moveTo(wall.a[0] * 0.6, wall.a[1] * 0.6);
            ctx.lineTo(wall.b[0] * 0.6, wall.b[1] * 0.6);
            ctx.stroke();
          }
          for (const o of m.objects.filter((o2) => ["door", "travel", "exit", "portal", "room-door", "rasura", "boss"].includes(o2.type))) {
            ctx.fillStyle = o.type === "rasura" ? "#335e49" : "#8a3b45";
            ctx.beginPath();
            ctx.arc(o.x * 0.6, o.y * 0.6, 5, 0, Math.PI * 2);
            ctx.fill();
            V.Engine.text(ctx, o.label.slice(0, 35), o.x * 0.6 + 9, o.y * 0.6, "#f2e4c4", 13);
          }
          if (m === V.World.current) {
            const p = V.Player.data;
            ctx.fillStyle = "#fff3a7";
            ctx.beginPath();
            ctx.arc(p.x * 0.6, p.y * 0.6, 8, 0, Math.PI * 2);
            ctx.fill();
          }
          if (N.target?.map === m.id) {
            ctx.strokeStyle = "#70e5a0";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(N.target.object.x * 0.6, N.target.object.y * 0.6, 16, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          const visible = this.view === "region" ? new Set([this.selected, ...N.edges(this.selected, true).map((e) => e.to)]) : new Set(Object.keys(V.World.maps));
          const edges = [], seen = new Set();
          for (const id of visible) for (const e of N.edges(id, true)) {
            if (!visible.has(e.to)) continue;
            const key = [id, e.to].sort().join("|");
            if (seen.has(key)) continue;
            seen.add(key);
            edges.push(e);
          }
          for (const [id, p] of Object.entries(positions)) {
            if (!visible.has(id)) continue;
            const m = V.World.maps[id], inside = m.theme === "room", w = inside ? 68 : 110, h = inside ? 46 : 74;
            ctx.fillStyle = inside ? "#c6b28b" : m.id === "beach" ? "#c1bb8b" : m.id === "park" || m.id === "garden" ? "#98a878" : "#b6aa80";
            ctx.beginPath();
            ctx.moveTo(p[0] - w, p[1] - h * 0.4);
            ctx.lineTo(p[0] - w * 0.4, p[1] - h);
            ctx.lineTo(p[0] + w * 0.7, p[1] - h * 0.7);
            ctx.lineTo(p[0] + w, p[1] + h * 0.4);
            ctx.lineTo(p[0] + w * 0.4, p[1] + h);
            ctx.lineTo(p[0] - w * 0.7, p[1] + h * 0.7);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#8a785155";
            ctx.lineWidth = 2;
            ctx.stroke();
            for (let i = 0; i < (inside ? 2 : 4); i++) {
              const x = p[0] - w + 20 + i * 29, y = p[1] - h + 12;
              ctx.strokeStyle = "#7d7756";
              ctx.beginPath();
              ctx.moveTo(x, y + 14);
              ctx.lineTo(x + 9, y);
              ctx.lineTo(x + 18, y + 14);
              ctx.stroke();
            }
          }
          for (const e of edges) {
            const p = positions[e.from], q = positions[e.to];
            if (!p || !q) continue;
            ctx.strokeStyle = e.allowed ? "#74603e" : "#8d7d6577";
            ctx.lineWidth = e.allowed ? 3 : 2;
            ctx.setLineDash(e.allowed ? [] : [7, 9]);
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(q[0], q[1]);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          for (const id of visible) {
            const p = positions[id], m = V.World.maps[id];
            if (!p || !m) continue;
            const discovered = a.story.visited.includes(id) || V.state.cozy?.visited?.includes(id) || id === V.World.current.id, done = m.chapter && V.state.completed.includes(m.chapter);
            ctx.fillStyle = id === V.World.current.id ? "#3b6658" : done ? "#5c7354" : discovered ? "#735c43" : "#a29273";
            ctx.beginPath();
            ctx.arc(p[0], p[1], id === this.selected ? 13 : 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#f4e0ae";
            ctx.lineWidth = 3;
            ctx.stroke();
            const labelHeight = Math.max(27, 20 / this.zoom), labelFont = Math.max(15, 12 / this.zoom);
            let label = m.name.split(" \xB7 ")[0];
            ctx.font = labelFont + 'px "VOICES Sans",sans-serif';
            while (ctx.measureText(label).width > 212 && label.length > 5) label = label.slice(0, -2) + "\u2026";
            ctx.fillStyle = "#ead8af";
            ctx.fillRect(p[0] - 112, p[1] + 18, 224, labelHeight);
            V.Engine.text(ctx, label, p[0], p[1] + 18 + labelHeight * 0.7, "#473a2c", labelFont, "center");
            if (done) V.Engine.text(ctx, "\u2713", p[0], p[1] + 6, "#f4edc6", 15, "center");
            if (N.target?.map === id) {
              ctx.strokeStyle = "#2b7f54";
              ctx.lineWidth = 3;
              ctx.strokeRect(p[0] - 21, p[1] - 21, 42, 42);
              V.Engine.text(ctx, "\u25C7 OBJETIVO", p[0], p[1] - 29, "#215b3e", 15, "center");
            }
          }
        }
        ctx.restore();
        ctx.strokeStyle = "#6d5737";
        ctx.lineWidth = 7;
        ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
        V.Engine.text(ctx, "NEW HARMONY \xB7 ATLAS VIVO", 28, 38, "#5e4a30", 16);
      },
      hit(e) {
        if (this.view === "local") return;
        const c = V.$("#adv-atlas-canvas"), r = c.getBoundingClientRect(), x = ((e.clientX - r.left) * c.width / r.width - this.pan.x) / this.zoom, y = ((e.clientY - r.top) * c.height / r.height - this.pan.y) / this.zoom, visible = this.view === "region" ? new Set([this.selected, ...N.edges(this.selected, true).map((e2) => e2.to)]) : new Set(Object.keys(V.World.maps));
        let best = null, d = 95;
        for (const [id, p] of Object.entries(this.positions())) {
          if (!visible.has(id)) continue;
          const dist = Math.hypot(p[0] - x, p[1] - y);
          if (dist < d) {
            best = id;
            d = dist;
          }
        }
        if (best) {
          this.selected = best;
          this.details();
          this.draw();
        }
      },
      details() {
        const m = V.World.maps[this.selected], root = V.$("#adv-atlas-detail");
        if (!m || !root) return;
        const edges = N.edges(m.id, true), fast = V.state.completed.includes(m.chapter) && N.mapRoute(V.World.current.id, m.id);
        root.innerHTML = `<div><h3>${esc(m.name)}</h3><p>${esc(m.design.purpose || "Um lugar da cidade ficcional de New Harmony.")}</p><small>Conex\xF5es: ${edges.map((e) => esc(V.World.maps[e.to].name.split(" \xB7 ")[0]) + (e.allowed ? "" : " \xB7 acesso pendente")).join(" / ") || "Nenhuma passagem configurada"}</small></div><div class="row"><button id="atlas-examine" class="secondary">Mapa local</button><button id="atlas-follow" class="primary">Rastrear caminho at\xE9 aqui</button>${fast ? '<button id="atlas-fast" class="secondary">Viagem r\xE1pida desbloqueada</button>' : ""}</div>`;
        V.$("#atlas-examine").onclick = () => this.open("local", m.id);
        V.$("#atlas-follow").onclick = () => {
          const route = N.mapRoute(V.World.current.id, m.id);
          if (m.id === V.World.current.id) N.track();
          else if (route?.length) {
            V.Progress.ensure().tracked = { destination: m.id };
            N.signature = "";
            N.timer = 0;
            V.Save.save();
          } else V.UI.toast("O acesso ainda depende das condi\xE7\xF5es indicadas.");
          V.UI.close();
        };
        V.$("#atlas-fast")?.addEventListener("click", () => {
          if (N.mapRoute(V.World.current.id, m.id) && V.state.completed.includes(m.chapter)) {
            V.UI.close();
            V.World.load(m.id);
          }
        });
      }
    };
  })();
});
