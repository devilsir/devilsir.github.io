/* Registered module: cooking-workshop */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("cooking-workshop", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, P = V.Playground, K = V.Cooking, A = V.CookingArt, D = V.CookingWorkshopData, Art = V.CookingWorkshopArtData, C = P.controllers[V.CookingData.id], clamp = V.clamp;
    const heat = new Set(["fry", "simmer", "steam", "bake"]);
    const effects = {
      scale: { colors: ["#fdf6de", "#b9d7e3", "#e8dec5"], count: 16, spread: 165, lift: 148, gravity: 265 },
      wash: { colors: ["#d0f6f3", "#83c6d5", "#f3fbe6"], count: 6, spread: 105, lift: 90, gravity: 205 },
      cut: { colors: ["#fff4d6", "#d8b474", "#e8d2ad"], count: 9, spread: 112, lift: 78, gravity: 230 },
      grate: { colors: ["#fff6e4", "#ecd6bc"], count: 10, spread: 108, lift: 78, gravity: 175 },
      grind: { colors: ["#eac489", "#d69e58", "#f2d69f"], count: 5, spread: 80, lift: 68, gravity: 160 },
      stir: { colors: ["#f5e2aa", "#d8ae61"], count: 5, spread: 78, lift: 56, gravity: 155 },
      knead: { colors: ["#fff7e3", "#eadac0"], count: 9, spread: 92, lift: 56, gravity: 88 },
      season: { colors: ["#e7d7a0", "#95be6c", "#d6844c"], count: 12, spread: 82, lift: 42, gravity: 210 },
      fold: { colors: ["#9fc46c", "#d5df96"], count: 5, spread: 64, lift: 48, gravity: 125 },
      shape: { colors: ["#ffedc1", "#d9b77f"], count: 7, spread: 86, lift: 54, gravity: 135 },
      layer: { colors: ["#c9dc96", "#e4c982", "#e39d75"], count: 6, spread: 74, lift: 60, gravity: 165 }
    };

    const W = V.CookingWorkshop = {
      images: {},
      shades: new Map(),
      recipe: null,
      run: null,
      visualScale: 0.78,
      plateScale: 0.8,
      load() {
        if (this.ready) return this.ready;
        this.ready = Promise.all(Object.entries(Art).map(([id, s]) => new Promise((resolve) => {
          const image = V.Assets.image();
          this.images[id] = image;
          image.onload = image.onerror = resolve;
          image.src = s.file + "?v=20261102-workshop1";
          V.AssetLoader.register(image, resolve);
        })));
        return this.ready;
      },
      plan(r) {
        return D.plans[K.recipe(r).id];
      },
      ensure(r) {
        const d = r.data;
        if (d.platingRevision !== D.revision) {
          if (K.step(r).kind === "plate") {
            d.placed = d.phase === "done" ? this.plan(r).parts.map((_, i) => i) : [];
            d.progress = d.phase === "done" ? 1 : 0;
          }
          d.platingRevision = D.revision;
          d.platingMotion = [];
          d.dragServing = null;
        }
        d.platingMotion ||= [];
        d.zoneSwipe ||= [0, 0, 0, 0, 0, 0];
        d.trail ||= [];
        d.popups ||= [];
        d.seasonSpots ||= [];
      },
      fit(sheet, frame, x, y, w, h, maxScale = 1.85) {
        const f = Art[sheet]?.frames[frame];
        if (!f) return null;
        const scale = Math.min(w / f.w, h / f.h, maxScale), dw = f.w * scale, dh = f.h * scale;
        return { x: Math.round(x + (w - dw) / 2), y: Math.round(y + (h - dh) / 2), w: Math.round(dw), h: Math.round(dh) };
      },
      art(c, sheet, frame, x, y, w, h, maxScale = 1.85) {
        const image = this.images[sheet], f = Art[sheet]?.frames[frame], rect = this.fit(sheet, frame, x, y, w, h, maxScale);
        if (!image?.naturalWidth || !rect) return rect;
        c.save();
        c.imageSmoothingEnabled = false;
        c.drawImage(image, f.x, f.y, f.w, f.h, rect.x, rect.y, rect.w, rect.h);
        c.restore();
        return rect;
      },
      cropFit(sheet, row, col, x, y, w, h, maxScale = 1.95) {
        const crop = A.crop(sheet, row, col);
        if (crop) {
          const scale = Math.min(w / crop.width, h / crop.height, maxScale), dw = crop.width * scale, dh = crop.height * scale;
          return { crop, x: Math.round(x + (w - dw) / 2), y: Math.round(y + (h - dh) / 2), w: Math.round(dw), h: Math.round(dh) };
        }
        const im = A.images[sheet] || V.NatureArt?.images[sheet];
        if (!im?.naturalWidth) return null;
        const rows = sheet === "world" || sheet === "new-dishes" ? 2 : 4, cols = 4, sw = im.naturalWidth / cols, sh = im.naturalHeight / rows;
        const scale = Math.min(w / sw, h / sh, maxScale), dw = sw * scale, dh = sh * scale;
        return { im, sx: col * sw, sy: row * sh, sw, sh, x: Math.round(x + (w - dw) / 2), y: Math.round(y + (h - dh) / 2), w: Math.round(dw), h: Math.round(dh) };
      },
      cropArt(c, sheet, row, col, x, y, w, h, maxScale = 1.95, alpha = 1) {
        const fit = this.cropFit(sheet, row, col, x, y, w, h, maxScale);
        if (!fit) return null;
        c.save();
        c.globalAlpha *= alpha;
        c.imageSmoothingEnabled = false;
        if (fit.crop) c.drawImage(fit.crop, fit.x, fit.y, fit.w, fit.h);
        else c.drawImage(fit.im, fit.sx, fit.sy, fit.sw, fit.sh, fit.x, fit.y, fit.w, fit.h);
        c.restore();
        return fit;
      },
      blendCrop(c, sheet, row, colFrom, colTo, progress, x, y, w, h, maxScale = 1.95) {
        const span = Math.max(0, colTo - colFrom);
        if (!span) return this.cropArt(c, sheet, row, colFrom, x, y, w, h, maxScale);
        const pos = clamp(progress, 0, 1) * span;
        const a = Math.min(colTo, colFrom + Math.floor(pos));
        const b = Math.min(colTo, a + 1);
        const mix = pos - Math.floor(pos);
        const rA = this.cropArt(c, sheet, row, a, x, y, w, h, maxScale, 1);
        if (b !== a && mix > 0.04) this.cropArt(c, sheet, row, b, x, y, w, h, maxScale, clamp(mix * 1.15, 0, 1));
        return rA;
      },
      shadedCrop(c, sheet, row, col, x, y, w, h, scorch = 0, tint = null, tintAlpha = 0, maxScale = 1.95) {
        const fit = this.cropFit(sheet, row, col, x, y, w, h, maxScale);
        if (!fit) return null;
        const char = Math.round(clamp(scorch, 0, 1) * 10);
        const tAmt = tint ? Math.round(clamp(tintAlpha, 0, 1) * 10) : 0;
        if (!char && !tAmt) return this.cropArt(c, sheet, row, col, x, y, w, h, maxScale);
        const key = "crop:" + sheet + ":" + row + ":" + col + ":" + char + ":" + (tint || "") + ":" + tAmt;
        let tile = this.shades.get(key);
        if (!tile) {
          tile = document.createElement("canvas");
          tile.width = fit.crop ? fit.crop.width : Math.round(fit.sw);
          tile.height = fit.crop ? fit.crop.height : Math.round(fit.sh);
          const ctx = tile.getContext("2d");
          if (fit.crop) ctx.drawImage(fit.crop, 0, 0);
          else ctx.drawImage(fit.im, fit.sx, fit.sy, fit.sw, fit.sh, 0, 0, tile.width, tile.height);
          ctx.globalCompositeOperation = "source-atop";
          if (tint && tAmt) {
            ctx.globalAlpha = tAmt / 10;
            ctx.fillStyle = tint;
            ctx.fillRect(0, 0, tile.width, tile.height);
          }
          if (char) {
            const dmg = char / 10;
            ctx.globalAlpha = dmg * 0.86;
            ctx.fillStyle = "#1f1813";
            ctx.fillRect(0, 0, tile.width, tile.height);
            ctx.globalAlpha = dmg * 0.5;
            ctx.fillStyle = "#120c09";
            for (let n = 0; n < 24; n++) {
              const px = n * 47 % tile.width, py = n * 37 % tile.height, sz = 3 + n % 6 * dmg;
              ctx.beginPath();
              ctx.ellipse(px, py, sz, sz * 0.55, n, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          if (this.shades.size >= 70) this.shades.delete(this.shades.keys().next().value);
          this.shades.set(key, tile);
        }
        c.save();
        c.imageSmoothingEnabled = false;
        c.drawImage(tile, fit.x, fit.y, fit.w, fit.h);
        c.restore();
        return fit;
      },
      stageRect(x, y, w, h) {
        const k = this.visualScale;
        return [x + w * (1 - k) / 2, y + h * (1 - k) / 2, w * k, h * k];
      },
      food(c, id, x, y, size = 118) {
        const f = D.foods[id];
        return f && this.art(c, f.sheet, f.frame, x - size / 2, y - size / 2, size, size);
      },
      shadedFood(c, id, x, y, size, doneness, scorch) {
        const f = D.foods[id], image = this.images[f.sheet];
        if (!image?.naturalWidth) return;
        const raw = Math.max(0, 10 - Math.round(doneness * 10)), char = Math.round(clamp(scorch, 0, 1) * 12), key = id + ":" + raw + ":" + char;
        if (!raw && !char) return this.food(c, id, x, y, size);
        let tile = this.shades.get(key);
        const cell = Art[f.sheet].frames[f.frame];
        if (!tile) {
          tile = document.createElement("canvas");
          tile.width = cell.w;
          tile.height = cell.h;
          const ctx = tile.getContext("2d");
          ctx.drawImage(image, cell.x, cell.y, cell.w, cell.h, 0, 0, cell.w, cell.h);
          const pale = raw / 10, damage = char / 12;
          ctx.globalCompositeOperation = "source-atop";
          if (pale) {
            const flour = ctx.createLinearGradient(0, 0, 0, cell.h);
            flour.addColorStop(0, "#fff6de");
            flour.addColorStop(0.6, "#f4e8cd");
            flour.addColorStop(1, "#be9b72");
            ctx.globalAlpha = pale * 0.72;
            ctx.fillStyle = flour;
            ctx.fillRect(0, 0, cell.w, cell.h);
          }
          if (damage) {
            ctx.globalAlpha = damage * 0.9;
            ctx.fillStyle = "#211d19";
            ctx.fillRect(0, 0, cell.w, cell.h);
            ctx.globalAlpha = damage * 0.54;
            ctx.fillStyle = "#140f0c";
            for (let n = 0; n < 31; n++) {
              const x2 = n * 53 % cell.w, y2 = n * 41 % cell.h, size2 = 3 + n % 7 * damage;
              ctx.beginPath();
              ctx.ellipse(x2, y2, size2, size2 * 0.54, n, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          if (this.shades.size >= 70) this.shades.delete(this.shades.keys().next().value);
          this.shades.set(key, tile);
        }
        const rect = this.fit(f.sheet, f.frame, x - size / 2, y - size / 2, size, size);
        c.save();
        c.imageSmoothingEnabled = false;
        c.drawImage(tile, rect.x, rect.y, rect.w, rect.h);
        c.restore();
      },
      shadow(c, cx, cy, rx, ry, alpha = 0.24) {
        c.save();
        c.fillStyle = "rgba(24, 18, 12, " + alpha + ")";
        c.beginPath();
        c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      },
      effect(r, origin) {
        const s = K.step(r), recipe = K.recipe(r), e = effects[s.kind], d = r.data;
        if (!e || V.settings.reducedMotion || !origin) return;
        if (["wash", "stir", "grind"].includes(s.kind) && d.t < (d.effectAt ?? -1)) return;
        d.effectAt = d.t + 0.07;
        const colors = s.kind === "season" && recipe.palette?.spice ? recipe.palette.spice : s.visual === "plantain-peel" ? ["#f2c94c", "#e6a732", "#fff1b8"] : s.visual === "okra-cut" ? ["#72a842", "#b9d978", "#f3f7d4"] : e.colors;
        const x = clamp(origin.x, 250, 710), y = clamp(origin.y, 155, 375);
        for (let i = 0; i < e.count; i++) {
          const seed = (i * 73 + r.moves * 31) % 101 / 100, side = i % 2 ? 1 : -1, life = 0.34 + seed * 0.4;
          d.particles.push({
            x: x + (seed - 0.5) * 18, y: y + (i % 3 - 1) * 6,
            vx: s.kind === "scale" ? 42 + seed * e.spread : side * e.spread * seed,
            vy: -e.lift * (0.4 + seed * 0.7), life, max: life, gravity: e.gravity,
            color: colors[i % colors.length], kind: s.kind, size: 2.2 + seed * 3.6,
            rotation: i, spin: side * (3 + seed * 8)
          });
        }
        if (d.particles.length > 72) d.particles.splice(0, d.particles.length - 72);
      },
      drawEffects(c, r) {
        const d = r.data;
        c.save();
        c.beginPath();
        c.rect(198, 108, 564, 300);
        c.clip();
        if (d.trail?.length > 1 && !V.settings.reducedMotion) {
          c.lineCap = "round";
          for (let i = 1; i < d.trail.length; i++) {
            const a = d.trail[i - 1], b = d.trail[i];
            if (Math.hypot(b.x - a.x, b.y - a.y) > 95) continue;
            const alpha = clamp(b.life / (b.max || 0.28), 0, 1);
            c.strokeStyle = b.color || "#fff4cf";
            c.globalAlpha = alpha * 0.72;
            c.lineWidth = (b.width || 5) * alpha;
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(b.x, b.y);
            c.stroke();
          }
          c.globalAlpha = 1;
        }
        for (const p of d.particles) {
          const size = p.size || 3;
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.rotation || 0);
          c.globalAlpha = Math.min(1, p.life / (p.max || 0.65) * 1.6);
          c.fillStyle = p.color;
          c.beginPath();
          if (p.kind === "scale") {
            c.moveTo(-size, 0);
            c.quadraticCurveTo(0, -size * 1.35, size, -size * 0.25);
            c.quadraticCurveTo(size * 0.55, size * 0.85, -size, 0);
            c.fill();
            c.strokeStyle = "#647986";
            c.lineWidth = 0.7;
            c.stroke();
          } else if (p.kind === "wash" || p.kind === "stir") {
            c.ellipse(0, 0, size * 0.58, size * 0.96, 0, 0, Math.PI * 2);
            c.fill();
          } else if (p.kind === "knead") {
            c.globalAlpha *= 0.42;
            c.arc(0, 0, size * (1.7 - p.life), 0, Math.PI * 2);
            c.fill();
          } else if (p.kind === "season") {
            c.arc(0, 0, size * 0.52, 0, Math.PI * 2);
            c.fill();
          } else {
            c.fillRect(-size * 0.5, -size * 0.5, size, size * 0.86);
          }
          c.restore();
        }
        c.restore();
        // Floating precision/status popups
        if (d.popups?.length) {
          for (const pop of d.popups) {
            const alpha = clamp(pop.life / (pop.max || 0.95) * 1.4, 0, 1);
            c.save();
            c.globalAlpha = alpha;
            c.font = '700 15px "VOICES Sans",sans-serif';
            const tw = c.measureText(pop.text).width + 20;
            this.rounded(c, pop.x - tw / 2, pop.y - 13, tw, 26, "rgba(21, 52, 43, 0.92)", pop.color, 13);
            this.text(c, pop.text, pop.x, pop.y, 13, pop.color);
            c.restore();
          }
        }
      },
      rounded(c, x, y, w, h, fill, stroke = "#799e94", radius = 12, lineWidth = 2) {
        c.save();
        c.fillStyle = fill;
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = lineWidth;
        }
        c.beginPath();
        c.roundRect(x, y, w, h, radius);
        c.fill();
        if (stroke) c.stroke();
        c.restore();
      },
      text(c, text, x, y, size = 15, color = "#f7ebd0", align = "center", weight = "700") {
        c.save();
        c.font = weight + " " + size + 'px "VOICES Sans",sans-serif';
        c.fillStyle = color;
        c.textAlign = align;
        c.textBaseline = "middle";
        c.fillText(text, x, y);
        c.restore();
      },
      drawKitchenBackdrop(c, r) {
        // The kitchen painting fills the whole stage, sides included.
        if (V.ChallengeScenes?.backdrop(c, "cozinha-saberes")) return;
        const bg = c.createLinearGradient(0, 0, 0, 540);
        bg.addColorStop(0, "#15362f");
        bg.addColorStop(0.55, "#1f493e");
        bg.addColorStop(1, "#122e28");
        c.fillStyle = bg;
        c.fillRect(0, 0, 960, 540);
        const cover = A.images.cover;
        if (cover?.naturalWidth) {
          c.save();
          c.globalAlpha = 0.22;
          c.drawImage(cover, 0, 0, 960, 540);
          c.restore();
        }
        // Warm golden sunlit glow from kitchen window
        const sun = c.createRadialGradient(840, 50, 20, 760, 120, 480);
        sun.addColorStop(0, "rgba(255, 224, 152, 0.17)");
        sun.addColorStop(1, "rgba(255, 224, 152, 0)");
        c.fillStyle = sun;
        c.fillRect(0, 0, 960, 540);
        // Subtle vignette to frame the central culinary station
        const vig = c.createRadialGradient(480, 270, 240, 480, 270, 540);
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(1, "rgba(8, 22, 18, 0.36)");
        c.fillStyle = vig;
        c.fillRect(0, 0, 960, 540);
      },
      drawStepHeader(c, r) {
        const d = r.data, steps = K.steps(r), activeIdx = r.training ? r.step : d.step;
        // Compact recipe step timeline strip
        const count = steps.length, spacing = Math.min(34, 340 / Math.max(1, count - 1));
        const startX = 480 - (count - 1) * spacing / 2, y = 60, grades = d.results || [];
        if (count > 1) {
          c.strokeStyle = "rgba(229, 213, 168, 0.32)";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(startX, y);
          c.lineTo(startX + (count - 1) * spacing, y);
          c.stroke();
          if (activeIdx > 0) {
            c.strokeStyle = "#9de0ac";
            c.beginPath();
            c.moveTo(startX, y);
            c.lineTo(startX + Math.min(count - 1, activeIdx) * spacing, y);
            c.stroke();
          }
        }
        for (let i = 0; i < count; i++) {
          const cx = startX + i * spacing;
          const done = i < activeIdx || (i === activeIdx && d.phase === "done");
          const current = i === activeIdx && d.phase !== "done";
          c.save();
          c.beginPath();
          c.arc(cx, y, current ? 7.5 : 5.5, 0, Math.PI * 2);
          const grade = i === activeIdx ? (d.quality ?? 1) * 100 : grades.find((x) => x.step === i)?.points ?? 100;
          c.fillStyle = done ? grade >= 92 ? "#ffd766" : grade >= 76 ? "#82cf95" : "#c9a98a" : current ? "#fff1cc" : "#254d40";
          c.fill();
          c.strokeStyle = done ? "#dff8e4" : current ? "#fff5d1" : "#87ab94";
          c.lineWidth = current ? 2.2 : 1.4;
          c.stroke();
          if (done) this.text(c, "\u2713", cx, y + 0.5, 8.5, "#15362c");
          else if (current) this.text(c, String(i + 1), cx, y + 0.5, 9, "#1d3b31");
          c.restore();
        }
      },
      drawWorkbench(c, kind, time, heatLevel = 0.5) {
        // Drop shadow
        this.rounded(c, 168, 86, 624, 386, "rgba(7, 20, 16, 0.38)", null, 18);
        // Warm handcrafted wood countertop
        const wood = c.createLinearGradient(0, 78, 0, 466);
        wood.addColorStop(0, "#c8955c");
        wood.addColorStop(0.5, "#b68049");
        wood.addColorStop(1, "#9a6837");
        this.rounded(c, 164, 80, 632, 386, wood, "#f0d7a3", 16, 2.5);
        // Subtle wood plank grain lines
        c.save();
        c.beginPath();
        c.roundRect(166, 82, 628, 382, 15);
        c.clip();
        c.fillStyle = "rgba(86, 52, 22, 0.14)";
        for (let y = 112; y < 462; y += 38) c.fillRect(166, y, 628, 2);
        // Jade ceramic tile backsplash edge at top of counter
        c.fillStyle = "#2b5e4f";
        c.fillRect(166, 82, 628, 18);
        c.fillStyle = "#3a7664";
        for (let tx = 172; tx < 790; tx += 36) c.fillRect(tx, 84, 32, 13);
        c.fillStyle = "#e8cf99";
        c.fillRect(166, 99, 628, 2);
        // Counterfront bevel shadow
        c.fillStyle = "rgba(62, 37, 15, 0.34)";
        c.fillRect(166, 455, 628, 10);
        c.restore();

        // Mode-matched recessed central work surface
        if (heat.has(kind)) {
          const hob = c.createLinearGradient(0, 110, 0, 402);
          hob.addColorStop(0, "#334740");
          hob.addColorStop(1, "#21312c");
          this.rounded(c, 206, 110, 548, 292, hob, "#6f8679", 12, 2);
          // Cast-iron stove rivets
          c.fillStyle = "#5f776c";
          for (const [rx, ry] of [[222, 124], [738, 124], [222, 388], [738, 388]]) {
            c.beginPath();
            c.arc(rx, ry, 4, 0, Math.PI * 2);
            c.fill();
          }
          if (kind !== "bake") {
            // Subtle cast-iron grate crossbars centered on burner
            c.save();
            c.strokeStyle = "rgba(18, 28, 25, 0.65)";
            c.lineWidth = 6;
            c.beginPath();
            c.ellipse(480, 296, 126, 56, 0, 0, Math.PI * 2);
            c.stroke();
            for (const a of [0.35, 1.2, 1.95, 2.8, 3.5, 4.35, 5.1, 5.95]) {
              c.beginPath();
              c.moveTo(480 + Math.cos(a) * 58, 296 + Math.sin(a) * 26);
              c.lineTo(480 + Math.cos(a) * 136, 296 + Math.sin(a) * 60);
              c.stroke();
            }
            c.restore();
          }
        } else if (kind === "wash") {
          const stone = c.createLinearGradient(0, 110, 0, 402);
          stone.addColorStop(0, "#dbe5dd");
          stone.addColorStop(1, "#c3d4c9");
          this.rounded(c, 206, 110, 548, 292, stone, "#6a8a7b", 12, 2);
          // Soft ceramic sink basin ring
          c.save();
          c.strokeStyle = "rgba(74, 128, 122, 0.25)";
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(480, 272, 185, 108, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        } else {
          // Warm butcher-block wooden cutting board + folded jade tea towel
          this.rounded(c, 206, 112, 548, 292, "rgba(68, 42, 18, 0.26)", null, 14);
          const board = c.createLinearGradient(0, 110, 0, 400);
          board.addColorStop(0, "#ecd09b");
          board.addColorStop(0.55, "#e2bf82");
          board.addColorStop(1, "#d2aa6a");
          this.rounded(c, 206, 108, 548, 292, board, "#855b32", 14, 2.5);
          c.save();
          c.beginPath();
          c.roundRect(208, 110, 544, 288, 12);
          c.clip();
          c.fillStyle = "rgba(130, 88, 42, 0.08)";
          for (let gy = 130; gy < 395; gy += 22) c.fillRect(208, gy, 544, 2);
          // Patterned jade kitchen cloth peeking along left edge
          c.fillStyle = "#f2ead4";
          c.fillRect(208, 110, 44, 288);
          c.fillStyle = "#316958";
          c.fillRect(216, 110, 6, 288);
          c.fillRect(236, 110, 9, 288);
          c.fillStyle = "#d99d4c";
          c.fillRect(226, 110, 4, 288);
          c.fillStyle = "rgba(74, 48, 22, 0.16)";
          c.fillRect(252, 110, 5, 288);
          // Cutting board thumb hole on upper right
          c.fillStyle = "#8a6036";
          c.beginPath();
          c.ellipse(724, 142, 13, 8, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "#b37e47";
          c.beginPath();
          c.ellipse(724, 144, 10, 6, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      },
      // --- SERVING / PLATING STAGE ---
      sources(r) {
        const groups = [];
        for (const [i, part] of this.plan(r).parts.entries()) {
          let g = groups.find((g2) => g2.food === part.food);
          if (!g) {
            g = { food: part.food, indices: [], label: D.foods[part.food].label };
            groups.push(g);
          }
          g.indices.push(i);
        }
        const h = groups.length === 1 ? 222 : groups.length === 2 ? 132 : 90, gap = 12, start = groups.length === 1 ? 148 : groups.length === 2 ? 134 : 122;
        return groups.map((g, i) => ({
          ...g, x: 146, y: start + i * (h + gap), w: 218, h,
          index: g.indices.find((i2) => !r.data.placed.includes(i2)),
          remaining: g.indices.filter((i2) => !r.data.placed.includes(i2)).length
        }));
      },
      target(r, index) {
        const part = this.plan(r).parts[index], k = this.plateScale;
        return part && { x: 626 + part.x * k, y: 266 + part.y * k, w: Math.max(82, part.size * 0.82 * k), h: Math.max(52, part.size * 0.5 * k) };
      },
      selected(r) {
        this.ensure(r);
        return this.plan(r).parts[r.data.selected] || this.plan(r).parts[0];
      },
      select(r, delta) {
        const list = this.plan(r).parts.map((_, i) => i).filter((i) => !r.data.placed.includes(i));
        if (!list.length) return;
        const at = list.indexOf(r.data.selected);
        r.data.selected = list[(Math.max(0, at) + delta + list.length) % list.length];
        P.controls();
      },
      place(r, index, from = null) {
        this.ensure(r);
        const d = r.data, part = this.plan(r).parts[index];
        if (d.phase !== "work" || !part || d.placed.includes(index)) return false;
        if (part.after?.some((i) => !d.placed.includes(i))) {
          K.mistake(r, part.sauce ? "Coloque as fatias no prato antes de regar com a calda." : "Sirva primeiro a base preparada, depois coloque esta por\xE7\xE3o por cima.");
          return false;
        }
        const source = this.sources(r).find((g) => g.indices.includes(index)), to = this.target(r, index);
        d.placed.push(index);
        d.platingMotion.push({ index, age: 0, from: from || { x: source.x + source.w / 2, y: source.y + source.h / 2 }, to: { x: to.x, y: to.y } });
        d.dragServing = null;
        V.Audio.sfx("collect");
        K.sfx("place", d.placed.length / this.plan(r).parts.length);
        K.spark(r, to.x, to.y, "#ffe08c");
        K.popup(r, to.x, to.y - 36, part.sauce ? "Calda regada!" : "Servido!", "#aef5c0");
        K.gain(r, 1 / this.plan(r).parts.length, to);
        d.selected = this.plan(r).parts.findIndex((_, i) => !d.placed.includes(i));
        if (d.selected < 0) d.selected = 0;
        if (d.phase === "work") P.feedback("\u2713 " + D.foods[part.food].label + " servido. " + d.placed.length + "/" + this.plan(r).parts.length + " por\xE7\xF5es no prato.");
        P.controls();
        P.save();
        return true;
      },
      servingPointer(r, type, p) {
        this.ensure(r);
        const d = r.data;
        d.tool = { ...p };
        d.hover = { x: p.x, y: p.y, active: type !== "cancel" };
        if (d.phase !== "work") return;
        if (type === "down") {
          const g = this.sources(r).find((g2) => g2.remaining && p.x >= g2.x && p.x <= g2.x + g2.w && p.y >= g2.y && p.y <= g2.y + g2.h);
          if (g) {
            d.selected = g.index;
            d.dragServing = { index: g.index, x: p.x, y: p.y, start: { x: p.x, y: p.y } };
            P.controls();
            return;
          }
          // Tap directly on the golden plate target to serve the currently selected portion
          const target = this.target(r, d.selected);
          if (target && Math.hypot((p.x - target.x) / (target.w * 0.95), (p.y - target.y) / (target.h * 1.15)) <= 1.25) {
            this.place(r, d.selected);
          }
          return;
        }
        if (type === "cancel") {
          d.dragServing = null;
          return;
        }
        if (!d.dragServing) return;
        if (type === "move") {
          d.dragServing.x = p.x;
          d.dragServing.y = p.y;
          return;
        }
        if (type === "up") {
          const drag = d.dragServing, target = this.target(r, drag.index);
          d.dragServing = null;
          if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 10) return;
          if (target && Math.hypot((p.x - target.x) / (target.w * 0.85), (p.y - target.y) / (target.h * 0.95)) <= 1.28) this.place(r, drag.index, p);
          else {
            K.hintMsg(r, "Leve a por\xE7\xE3o at\xE9 o contorno dourado do prato (ou toque diretamente no prato).");
            d.returnServing = { index: drag.index, x: p.x, y: p.y, age: 0 };
          }
        }
      },
      foldPoint(r) {
        const rect = this.fit("complete-preparation", 12, ...this.stageRect(280, 142, 400, 234)), points = [[0.18, 0.2], [0.82, 0.2], [0.82, 0.8], [0.18, 0.8]];
        const [x, y] = points[r.data.placed.length % 4];
        return { x: rect.x + rect.w * x, y: rect.y + rect.h * y };
      },
      fishZones() {
        const rect = this.fit("complete-preparation", 0, ...this.stageRect(280, 142, 400, 234)), x = rect.x + rect.w * 0.22, y = rect.y + rect.h * 0.26, w = rect.w * 0.66, h = rect.h * 0.52;
        return Array.from({ length: 6 }, (_, i) => ({ x: x + i % 3 * w / 3, y: y + Math.floor(i / 3) * h / 2, w: w / 3, h: h / 2 }));
      },
      drawFishMarks(c, r) {
        const zones = this.fishZones();
        for (const [i, z] of zones.entries()) {
          const done = r.data.zones[i];
          c.save();
          c.strokeStyle = done ? "rgba(138, 214, 158, 0.55)" : "#ffe086";
          c.fillStyle = done ? "rgba(138, 214, 158, 0.08)" : "rgba(255, 224, 134, 0.14)";
          c.lineWidth = done ? 1.2 : 2.4;
          c.beginPath();
          c.roundRect(z.x + 2, z.y + 2, z.w - 4, z.h - 4, 6);
          c.fill();
          c.stroke();
          if (done) this.text(c, "\u2713", z.x + z.w / 2, z.y + z.h / 2, 13, "#4e8f61");
          c.restore();
        }
        const p = K.point(r), t = V.settings.reducedMotion ? 0 : r.data.t;
        const drift = Math.sin(t * 4.5) * 6;
        this.rounded(c, p.x - 16 + drift, p.y - 14, 32, 28, "rgba(25, 62, 50, 0.88)", "#ffe290", 8, 1.8);
        this.text(c, "\u2192", p.x + drift, p.y, 18, "#fff4cf");
        this.rounded(c, 376, 368, 208, 24, "rgba(24, 58, 47, 0.88)", "#e6cf94", 12, 1.5);
        this.text(c, "CAUDA \u2192 CABE\xC7A \xB7 ARRASTE", 480, 380, 11.5, "#fff2cf");
      },
      scrapePointer(r, type, p) {
        this.ensure(r);
        const d = r.data;
        d.tool = { ...p };
        d.hover = { x: p.x, y: p.y, active: type !== "cancel" };
        if (d.phase !== "work") return;
        if (type === "down") {
          d.stroke = { ...p };
          d.lastP = { ...p };
          return;
        }
        if (type === "cancel") {
          d.stroke = null;
          d.lastP = null;
          return;
        }
        if (!d.stroke) return;
        const zones = this.fishZones();
        if (type === "move" && d.lastP) {
          const dx = p.x - d.lastP.x, dy = Math.abs(p.y - d.lastP.y);
          if (dx > 2 && dy < 40) {
            K.addTrail(r, p.x, p.y, "#e5f4ff", 5);
            for (let i = 0; i < zones.length; i++) {
              if (d.zones[i]) continue;
              const z = zones[i];
              if (p.x >= z.x - 10 && p.x <= z.x + z.w + 14 && p.y >= z.y - 14 && p.y <= z.y + z.h + 14) {
                d.zoneSwipe[i] = (d.zoneSwipe[i] || 0) + dx;
                if (d.zoneSwipe[i] >= z.w * 0.34) {
                  d.zones[i] = true;
                  K.sfx("scale");
                  K.gain(r, 1 / 6, { x: z.x + z.w * 0.65, y: z.y + z.h * 0.5 });
                  if (d.zones.filter(Boolean).length === 3) K.popup(r, 480, 185, "Metade limpa!", "#c8f2d4");
                }
              }
            }
          }
          d.lastP = { ...p };
          return;
        }
        if (type !== "up") return;
        const a = d.stroke;
        d.stroke = null;
        d.lastP = null;
        const i = zones.findIndex((z) => a.x >= z.x - 10 && a.x <= z.x + z.w + 10 && a.y >= z.y - 12 && a.y <= z.y + z.h + 12);
        if (i >= 0 && !d.zones[i] && p.x - a.x >= zones[i].w * 0.36 && Math.abs(p.y - a.y) < zones[i].h * 1.3) {
          d.zones[i] = true;
          K.sfx("scale");
          K.gain(r, 1 / 6, { x: zones[i].x + zones[i].w * 0.62, y: a.y });
        } else if (p.x - a.x < -38) {
          K.mistake(r, "Raspe da cauda \xE0 cabe\xE7a, seguindo a seta para a direita.");
        }
      },
      background(c, r) {
        this.drawKitchenBackdrop(c, r);
        this.drawStepHeader(c, r);
        // Serving oak tabletop
        this.rounded(c, 114, 88, 732, 376, "rgba(7, 20, 16, 0.36)", null, 18);
        const wood = c.createLinearGradient(0, 84, 0, 460);
        wood.addColorStop(0, "#c8955c");
        wood.addColorStop(0.55, "#b37d46");
        wood.addColorStop(1, "#986636");
        this.rounded(c, 110, 82, 740, 376, wood, "#f0d7a3", 16, 2.5);
        c.save();
        c.beginPath();
        c.roundRect(112, 84, 736, 372, 15);
        c.clip();
        c.fillStyle = "rgba(86, 52, 22, 0.13)";
        for (let y = 114; y < 454; y += 36) c.fillRect(112, y, 736, 2);
        // Woven jade-and-cream table runner strip behind serving zone
        c.fillStyle = "#efe6cc";
        c.fillRect(390, 84, 458, 372);
        c.fillStyle = "#d9cea8";
        c.fillRect(390, 84, 5, 372);
        c.fillStyle = "#316958";
        c.fillRect(402, 84, 6, 372);
        c.fillRect(828, 84, 6, 372);
        c.fillStyle = "#d99d4c";
        c.fillRect(412, 84, 3, 372);
        c.fillRect(821, 84, 3, 372);
        c.restore();
        // Woven straw round trivet under plate/bowl
        c.save();
        c.fillStyle = "#cfa462";
        c.strokeStyle = "#8f6532";
        c.lineWidth = 2.5;
        c.beginPath();
        c.ellipse(626, 274, 174, 108, 0, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.strokeStyle = "rgba(138, 96, 44, 0.35)";
        c.lineWidth = 1.6;
        for (const scale of [0.86, 0.72, 0.56]) {
          c.beginPath();
          c.ellipse(626, 274, 174 * scale, 108 * scale, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      },
      plate(c, r, cx = 626, cy = 266, scale = this.plateScale, complete = false) {
        const plan = this.plan(r), d = r.data;
        c.save();
        c.translate(cx, cy);
        c.scale(scale, scale);
        this.shadow(c, 0, 26, 152, 68, 0.2);
        this.art(c, "prepared-sweets-tools", plan.vessel === "bowl" ? 14 : 13, -177, -103, 354, 206);
        const selected = d.phase === "work" && !complete ? this.target(r, d.dragServing?.index ?? d.selected) : null;
        if (selected) {
          const pulse = V.settings.reducedMotion ? 0 : Math.sin(d.t * 4.5) * 0.16;
          c.save();
          c.strokeStyle = "#c99634";
          c.fillStyle = "rgba(247, 217, 134, " + (0.16 + pulse * 0.3) + ")";
          c.lineWidth = 3.2;
          c.setLineDash([7, 5]);
          c.beginPath();
          c.ellipse((selected.x - 626) / this.plateScale, (selected.y - 266) / this.plateScale + 10, selected.w * 0.48 / this.plateScale, selected.h * 0.42 / this.plateScale, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.setLineDash([]);
          c.restore();
        }
        const placed = complete && !(K.orderFor?.(r, "portion") && d.placed.length) ? plan.parts.map((_, i) => i) : d.placed;
        const depth = (i) => plan.parts[i].sauce ? 100 : plan.parts[i].after?.length ? 60 : plan.parts[i].y;
        const flying = (i) => !complete && !V.settings.reducedMotion && d.platingMotion.some((m) => m.index === i && m.age < 0.32);
        const ordered = [...placed].sort((a, b) => depth(a) - depth(b) || a - b);
        for (const i of ordered) {
          const part = plan.parts[i];
          if (flying(i)) continue;
          if (part.fill && placed.some((j) => j > i && plan.parts[j].food === part.food && !flying(j))) continue;
          if (part.sauce) {
            // Rich draped custard glaze over malva pudding slices
            c.save();
            const glaze = c.createLinearGradient(-85, -35, 85, 35);
            glaze.addColorStop(0, "rgba(255, 245, 206, 0.92)");
            glaze.addColorStop(1, "rgba(240, 210, 144, 0.86)");
            c.fillStyle = glaze;
            for (const [sx, sy] of [[-48, -4], [48, 4]]) {
              c.beginPath();
              c.ellipse(sx, sy - 10, 34, 12, -0.08, 0, Math.PI * 2);
              c.fill();
              for (const dx of [-18, -4, 12]) {
                c.beginPath();
                c.ellipse(sx + dx, sy + 5, 5, 13, 0, 0, Math.PI * 2);
                c.fill();
              }
            }
            c.fillStyle = "rgba(255, 252, 238, 0.72)";
            c.beginPath();
            c.ellipse(-54, -15, 14, 4, -0.1, 0, Math.PI * 2);
            c.ellipse(42, -7, 14, 4, -0.1, 0, Math.PI * 2);
            c.fill();
            c.restore();
          } else this.food(c, part.food, part.x, part.y, part.size);
        }
        c.restore();
      },
      drawServing(c, r) {
        this.ensure(r);
        const d = r.data;
        this.background(c, r);
        this.plate(c, r);
        for (const g of this.sources(r)) {
          const selected = g.indices.includes(d.selected) && d.phase === "work";
          const hovered = d.hover?.active && g.remaining && d.hover.x >= g.x && d.hover.x <= g.x + g.w && d.hover.y >= g.y && d.hover.y <= g.y + g.h;
          const fill = !g.remaining ? "#cad4c2" : selected ? "#fdf2d2" : hovered ? "#f5ebd2" : "#ece5d1";
          this.rounded(c, g.x, g.y, g.w, g.h, fill, selected ? "#c69231" : "#7e9580", 12, selected ? 2.8 : 2);
          const large = g.h > 150, size = large ? 120 : g.h > 105 ? 82 : 62, iy = g.y + (large ? 79 : g.h > 105 ? 46 : 31);
          if (g.remaining) this.food(c, g.food, g.x + g.w / 2, iy, size * this.visualScale);
          else this.text(c, "\u2713", g.x + g.w / 2, iy, 32, "#4f8566");
          this.text(c, g.label, g.x + g.w / 2, g.y + g.h - 30, 12.5, "#234a3c");
          this.text(c, g.remaining ? g.remaining + " " + (g.remaining > 1 ? "por\xE7\xF5es prontas" : "por\xE7\xE3o pronta") : "\u2713 servido", g.x + g.w / 2, g.y + g.h - 13, 11.5, "#4d7560", "center", "600");
        }
        if (d.phase === "work") {
          const part = this.selected(r), target = this.target(r, d.selected);
          this.rounded(c, 442, 408, 368, 28, "rgba(25, 62, 51, 0.9)", "#e5cc8e", 14, 1.5);
          this.text(c, part.sauce ? "Arraste ou toque no prato para regar com a calda" : "Arraste ou toque no contorno dourado para servir", 626, 422, 12, "#fff2cf");
          if (d.dragServing) {
            c.save();
            c.globalAlpha = 0.94;
            this.shadow(c, d.dragServing.x, d.dragServing.y + 34, 34, 12, 0.22);
            this.food(c, part.food, d.dragServing.x, d.dragServing.y, 116 * this.plateScale);
            c.restore();
          } else {
            const source = this.sources(r).find((g) => g.indices.includes(d.selected));
            if (source && target) {
              const sx = source.x + source.w + 8, sy = source.y + source.h / 2;
              const ex = target.x - target.w * 0.44, ey = target.y - 6;
              const mx = (sx + ex) / 2, my = Math.min(sy, ey) - 46;
              c.save();
              c.strokeStyle = "rgba(198, 146, 49, 0.72)";
              c.lineWidth = 2.6;
              c.setLineDash([6, 6]);
              c.beginPath();
              c.moveTo(sx, sy);
              c.quadraticCurveTo(mx, my, ex, ey);
              c.stroke();
              c.setLineDash([]);
              if (!V.settings.reducedMotion) {
                const t = d.t * 0.75 % 1, inv = 1 - t;
                const px = inv * inv * sx + 2 * inv * t * mx + t * t * ex;
                const py = inv * inv * sy + 2 * inv * t * my + t * t * ey;
                c.fillStyle = "#e2ad3b";
                c.beginPath();
                c.arc(px, py, 5.5, 0, Math.PI * 2);
                c.fill();
                c.strokeStyle = "#fff5d2";
                c.lineWidth = 1.6;
                c.stroke();
              }
              c.restore();
            }
          }
        }
        for (const motion of d.platingMotion) {
          if (V.settings.reducedMotion || motion.age >= 0.32) continue;
          const t = Math.min(1, motion.age / 0.32), ease = 1 - (1 - t) ** 3, part = this.plan(r).parts[motion.index];
          const x = motion.from.x + (motion.to.x - motion.from.x) * ease;
          const y = motion.from.y + (motion.to.y - motion.from.y) * ease - Math.sin(t * Math.PI) * 34;
          this.food(c, part.food, x, y, part.size * this.plateScale * (0.82 + 0.2 * t));
        }
        if (d.returnServing && !V.settings.reducedMotion) {
          const m = d.returnServing, g = this.sources(r).find((g2) => g2.indices.includes(m.index));
          if (g) {
            const t = Math.min(1, m.age / 0.24);
            this.food(c, this.plan(r).parts[m.index].food, m.x + (g.x + g.w / 2 - m.x) * t, m.y + (g.y + g.h / 2 - m.y) * t, 96 * this.plateScale);
          }
        }
        if (d.phase === "done") {
          this.vapor(c, { x: 626, y: 245, rx: 110, ry: 40 }, d.t, 0.55, 0, "simmer", K.recipe(r).palette?.steam);
        }
        this.drawEffects(c, r);
        const total = this.plan(r).parts.length;
        this.drawBottomProgress(c, d.placed.length / total, d.phase === "done", d.phase === "done" ? "\u2713 PRATO MONTADO \xB7 SERVINDO SUA RECEITA" : K.orderFor?.(r, "portion") ? d.placed.length + " no prato" : d.placed.length + " de " + total);
      },
      // --- COOKWARE & EFFECTS ---
      opening(rect, frame) {
        const [x, y, w, h] = [[0.41, 0.605, 0.365, 0.275], [0.5, 0.345, 0.345, 0.217], [0.5, 0.355, 0.325, 0.23], [0.5, 0.515, 0.34, 0.28]][frame];
        return { x: rect.x + rect.w * x, y: rect.y + rect.h * y, rx: rect.w * w, ry: rect.h * h };
      },
      surface(c, { x, y, rx, ry }) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      },
      bubbles(c, rim, kind, time, heatLevel) {
        if (!["fry", "simmer"].includes(kind) || V.settings.reducedMotion) return;
        const { x, y, rx, ry } = rim;
        const count = kind === "fry" ? 15 : 12;
        for (let n = 0; n < count; n++) {
          const life = (time * (0.55 + heatLevel * 0.95) + n * 0.37) % 1, a = n * 2.399;
          const radius = n % 3 === 0 ? 0.35 : 0.68, px = x + Math.cos(a) * rx * radius, py = y + Math.sin(a) * ry * radius * 0.72;
          c.globalAlpha = (1 - life) * 0.68;
          c.strokeStyle = kind === "fry" ? "#ffe39e" : "#f5eed2";
          c.lineWidth = 1.4;
          c.beginPath();
          c.ellipse(px, py, 1.8 + life * 3.8, 1.1 + life * 1.9, 0, 0, Math.PI * 2);
          c.stroke();
        }
        c.globalAlpha = 1;
      },
      vapor(c, rim, time, heatLevel, scorch, kind, tint = "#f5eed9") {
        if (V.settings.reducedMotion || heatLevel < 0.24) return;
        const { x, y, rx, ry } = rim, smoke = scorch > 0.28;
        c.save();
        c.beginPath();
        c.rect(225, 112, 510, 290);
        c.clip();
        const count = smoke ? 9 : kind === "steam" ? 8 : 6;
        for (let n = 0; n < count; n++) {
          const life = (time * (0.34 + heatLevel * 0.26) + n * (1 / count)) % 1;
          const px = x + (n / Math.max(1, count - 1) - 0.5) * rx * (smoke ? 0.65 : 1.15) + Math.sin(life * 6.5 + n) * 12;
          const py = y - ry * 0.35 - life * (smoke ? 105 : kind === "steam" ? 85 : 64);
          c.globalAlpha = Math.sin(life * Math.PI) * (smoke ? 0.6 : kind === "fry" ? 0.25 : 0.5);
          if (smoke) {
            c.fillStyle = "#2b2a26";
            c.beginPath();
            c.ellipse(px, py, 5 + life * 15, 4 + life * 7, -0.2, 0, Math.PI * 2);
            c.fill();
          } else {
            c.strokeStyle = tint;
            c.lineWidth = 2.4 + life * 1.4;
            c.lineCap = "round";
            c.beginPath();
            c.moveTo(px, py + 15);
            c.quadraticCurveTo(px - 10, py + 6, px, py);
            c.stroke();
          }
        }
        c.restore();
      },
      pourPitcher(c, rim, d, t, color, goldenJug = false) {
        const { x, y, rx, ry } = rim;
        const pour = !!d.pouring;
        const px = x + rx * 0.92, py = y - ry - 48;
        const toX = x + rx * 0.08, toY = y + ry * (0.58 - d.fill * 0.42);
        if (pour) {
          c.save();
          c.lineCap = "round";
          const fromX = px - 28, fromY = py + 10;
          for (const [width, col] of [[10, "rgba(70, 52, 34, 0.24)"], [6.5, color], [2.2, "#fff9e8"]]) {
            c.strokeStyle = col;
            c.lineWidth = width;
            c.beginPath();
            c.moveTo(fromX, fromY);
            c.quadraticCurveTo(fromX - 24, fromY + 26, toX, toY);
            c.stroke();
          }
          const ripple = V.settings.reducedMotion ? 0.3 : t * 2.1 % 1;
          c.strokeStyle = "#fff8df";
          c.globalAlpha = 1 - ripple;
          c.lineWidth = 2;
          this.surface(c, { x: toX, y: toY, rx: 6 + ripple * 18, ry: 2.5 + ripple * 6.5 });
          c.stroke();
          c.restore();
        }
        // Tilting ceramic pitcher sprite
        c.save();
        c.translate(px + 10, py - 2);
        c.rotate(pour ? -0.46 : -0.1);
        this.art(c, "prepared-sweets-tools", goldenJug ? 12 : 8, -42, -38, 84, 76);
        c.restore();
      },
      burner(c, rect, heat2, time, cx = rect.x + rect.w / 2) {
        const level = clamp(heat2, 0, 1), y = rect.y + rect.h + 5, width = rect.w * 0.49, t = V.settings.reducedMotion ? 0 : time;
        c.save();
        const glow = c.createRadialGradient(cx, y - 2, 4, cx, y - 2, width * 0.78);
        glow.addColorStop(0, "rgba(246, 165, 58, " + (0.14 + level * 0.24) + ")");
        glow.addColorStop(1, "rgba(238, 176, 75, 0)");
        c.fillStyle = glow;
        c.fillRect(cx - width * 1.1, y - width * 0.65, width * 2.2, width * 1.15);
        c.fillStyle = "#1f322c";
        c.beginPath();
        c.ellipse(cx, y + 4, width * 0.62, 9.5, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "#8ea398";
        c.lineWidth = 2;
        c.stroke();
        const tongue = (x, base, w, h, lean, color) => {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(x - w / 2, base);
          c.bezierCurveTo(x - w * 0.65, base - h * 0.4, x + lean - w * 0.25, base - h * 0.72, x + lean, base - h);
          c.bezierCurveTo(x + lean + w * 0.2, base - h * 0.55, x + w * 0.6, base - h * 0.24, x + w / 2, base);
          c.closePath();
          c.fill();
        };
        for (let n = 0; n < 9; n++) {
          const x = cx - width / 2 + n * width / 8, sway = Math.sin(t * 4.2 + n * 1.7), h = 7 + level * (14 + Math.sin(t * 4.5 + n) * 3.2);
          tongue(x, y, 9.5, h, sway * 2.6, level > 0.78 ? "#e85f2c" : "#e59f47");
          tongue(x, y, 6.2, h * 0.68, sway * 1.5, "#fbe08e");
          tongue(x, y + 1, 8, 5 + level * 3.5, 0, "#5fc0d8");
          tongue(x, y + 1, 3.2, 4.2, 0, "#d7f6f8");
        }
        c.strokeStyle = "#364f45";
        c.lineWidth = 4;
        for (const dx of [-width * 0.38, width * 0.38]) {
          c.beginPath();
          c.moveTo(cx + dx, y + 9);
          c.lineTo(cx + dx * 0.7, y - 3);
          c.stroke();
        }
        c.restore();
      },
      drawOvenChamber(c, d) {
        this.rounded(c, 286, 126, 388, 260, "#465b53", "#d8e2d2", 12, 2);
        this.rounded(c, 304, 144, 352, 224, "#1e2f29", "#8ea193", 6, 2);
        const glow = c.createRadialGradient(480, 284, 18, 480, 284, 178);
        glow.addColorStop(0, "rgba(242, 146, 56, " + (0.24 + d.heat * 0.36) + ")");
        glow.addColorStop(1, "rgba(227, 154, 60, 0)");
        c.fillStyle = glow;
        c.fillRect(306, 146, 348, 220);
        // Top & bottom glowing oven coils
        const coilColor = d.heat > 0.78 ? "#ff6c36" : d.heat > 0.35 ? "#f5a54a" : "#756556";
        c.strokeStyle = coilColor;
        c.lineWidth = 3.5;
        for (const yy of [156, 354]) {
          c.beginPath();
          c.moveTo(332, yy);
          c.lineTo(628, yy);
          c.stroke();
        }
        // Chrome oven wire rack
        c.strokeStyle = "#a6b8ae";
        c.lineWidth = 2.2;
        for (const yy of [336, 344]) {
          c.beginPath();
          c.moveTo(324, yy);
          c.lineTo(636, yy);
          c.stroke();
        }
      },
      // --- RECIPE-SPECIFIC AUTHENTIC STAGE RENDERER ---
      materials(r) {
        const s = K.step(r);
        if (s.visual && D.materials?.[s.visual]) return D.materials[s.visual];
        const title = s.title.toLowerCase();
        if (s.kind === "shape") return [{ sheet: "complete-preparation", frame: 11, label: "Massa preparada" }, { sheet: "complete-preparation", frame: 11, label: "Por\xE7\xE3o de massa" }, { sheet: "complete-preparation", frame: 11, label: "Por\xE7\xE3o de massa" }];
        if (/postas|peixe/.test(title)) return [{ sheet: "complete-preparation", frame: 1, label: "Peixe limpo" }, { sheet: "complete-preparation", frame: 3, label: "Cebola picada" }, { sheet: "complete-preparation", frame: 15, label: "Legumes picados" }];
        if (/folha|calulu|quiabo/.test(title)) return [{ sheet: "complete-preparation", frame: 1, label: "Peixe preparado" }, { sheet: "extras", row: 0, col: 2, label: "Quiabo cortado" }, { sheet: "prepared-sweets-tools", frame: 10, label: "Folhas e temperos" }];
        return [{ sheet: "complete-preparation", frame: 7, label: "Ingredientes separados" }, { sheet: "complete-preparation", frame: 3, label: "Cebola picada" }, { sheet: "complete-preparation", frame: 15, label: "Legumes preparados" }];
      },
      drawMatSprite(c, item, x, y, w, h) {
        if (!item) return;
        if (item.frame !== void 0 && Art[item.sheet]) return this.art(c, item.sheet, item.frame, x, y, w, h, 1.4);
        if (item.row !== void 0) return this.cropArt(c, item.sheet, item.row, item.col, x, y, w, h, 1.4);
        return this.art(c, "complete-preparation", 7, x, y, w, h, 1.4);
      },
      drawMaterials(c, r) {
        const parts = this.materials(r), d = r.data;
        for (let i = 0; i < 3; i++) {
          const x = 296 + i * 141, done = d.placed.includes(i), selected = i === d.selected && !done;
          const hovered = d.hover?.active && !done && d.hover.x >= x && d.hover.x <= x + 86 && d.hover.y >= 376 && d.hover.y <= 438;
          const lift = hovered ? -3 : 0;
          this.rounded(c, x, 376 + lift, 86, 58, done ? "#9aad95" : selected ? "#fce9b8" : "#e2dbc5", selected ? "#c69132" : "#567964", 8, selected ? 2.5 : 1.8);
          if (!done) this.drawMatSprite(c, parts[i], x + 10, 380 + lift, 66, 46);
          else this.text(c, "\u2713", x + 43, 405, 22, "#35664b");
          this.text(c, String(i + 1), x + 43, 444, 11.5, "#3a2510");
        }
        const active = parts[d.selected] || parts[0];
        this.rounded(c, 355, 452, 250, 22, "rgba(24, 58, 47, 0.9)", "#e5cc8e", 11, 1.4);
        this.text(c, active.label, 480, 463, 11.5, "#fff2cf");
        // Live floating drag sprite
        if (d.dragMat && !d.placed.includes(d.dragMat.index)) {
          const item = parts[d.dragMat.index];
          c.save();
          this.shadow(c, d.dragMat.x, d.dragMat.y + 30, 32, 11, 0.24);
          this.drawMatSprite(c, item, d.dragMat.x - 42, d.dragMat.y - 34, 84, 68);
          c.restore();
        }
      },
      renderRecipeStep(c, r, s, progress, x, y, w, h) {
        const d = r.data, kind = s.kind, vis = s.visual || "", id = K.recipe(r).id, recipe = K.recipe(r);
        const time = V.settings.reducedMotion ? 0 : d.t, scorch = d.scorch || 0;
        const bounce = V.settings.reducedMotion ? 0 : d.animation > 0 ? Math.sin((0.35 - d.animation) * 24) * 3 : 0;
        const steamTint = recipe.palette?.steam || "#f5eed9";
        const liquidColor = s.liquid || recipe.palette?.liquid || "#e7ddc2";
        const goldenJug = /calda|dend|caldo/.test((s.title + " " + vis).toLowerCase()) || vis === "bobotie-pour" || vis === "koesister-pour";

        // 1. BAKE (Bobotie & Malva pudding inside glowing oven)
        if (kind === "bake") {
          this.drawOvenChamber(c, d);
          let rect;
          if (vis === "bobotie-bake") {
            const col = progress >= 0.55 ? 3 : 2;
            this.shadow(c, 480, 322, 108, 22, 0.35);
            rect = this.shadedCrop(c, "sweets", 0, col, x + 20, y + 18, w - 40, h - 22, scorch, progress < 0.3 ? "#fff3cf" : null, progress < 0.3 ? (0.3 - progress) * 0.45 : 0);
          } else if (vis === "malva-bake") {
            const col = progress >= 0.5 ? 2 : 1;
            this.shadow(c, 480, 322, 108, 22, 0.35);
            rect = this.shadedCrop(c, "new-prep", 2, col, x + 20, y + 16, w - 40, h - 22, scorch);
          } else {
            rect = this.art(c, "empty-cookware", 3, x, y + 8, w, h);
            const rim = this.opening(rect, 3);
            this.shadedFood(c, this.plan(r).parts[0].food, rim.x, rim.y, rim.rx * 1.5, progress, scorch);
          }
          if (rect) this.vapor(c, { x: 480, y: 230, rx: 105, ry: 34 }, time, d.heat, scorch, kind, steamTint);
          return true;
        }

        // 2. FRY (Acaraje, Amagwinya, Koesister, Red-red plantain)
        if (kind === "fry") {
          const rect = this.fit("empty-cookware", 0, x, y, w, h), rim = this.opening(rect, 0);
          this.burner(c, rect, d.heat, time, rim.x);
          this.art(c, "empty-cookware", 0, x, y, w, h);
          c.save();
          this.surface(c, rim);
          c.clip();
          c.fillStyle = id === "acaraje" ? "#c25019df" : id === "red-red" ? "#c47422d9" : "#b87f2cd6";
          this.surface(c, { ...rim, y: rim.y + rim.ry * 0.25, ry: rim.ry * 0.84 });
          c.fill();
          const flip = d.flipped && !V.settings.reducedMotion ? clamp(1 - d.animation / 0.65, 0, 1) : 1;
          const doneness = clamp(d.flipped && flip > 0.5 ? (progress - 0.16) / 0.84 : progress / 0.65, 0, 1);
          const turn = flip < 1 ? Math.sin(flip * Math.PI) : 0;
          if (vis === "koesister-fry") {
            // Plain oval spiced koesisters browning (NO coconut yet!)
            for (const [dx, dy] of [[-0.36, -0.22], [0.35, -0.1], [0, 0.3]]) {
              c.save();
              c.translate(rim.x + dx * rim.rx, rim.y + dy * rim.ry - turn * 11);
              c.scale(1, 1 - turn * 0.72);
              const r1 = 22, r2 = 14;
              const tone = scorch > 0.25 ? "#2e221b" : doneness > 0.6 ? "#a8521b" : doneness > 0.25 ? "#c97b32" : "#e5bc78";
              c.fillStyle = tone;
              c.strokeStyle = "#5c2e10";
              c.lineWidth = 2;
              c.beginPath();
              c.ellipse(0, 0, r1, r2, -0.2, 0, Math.PI * 2);
              c.fill();
              c.stroke();
              c.fillStyle = "rgba(255, 232, 182, 0.35)";
              c.beginPath();
              c.ellipse(-5, -4, 9, 4, -0.2, 0, Math.PI * 2);
              c.fill();
              c.restore();
            }
          } else if (vis === "acaraje-fry") {
            // Plump bean fritters turning crisp golden in dendê oil
            for (const [dx, dy] of [[-0.4, -0.24], [0.38, -0.14], [0, 0.32]]) {
              c.save();
              c.translate(rim.x + dx * rim.rx, rim.y + dy * rim.ry - turn * 11);
              c.scale(1, 1 - turn * 0.72);
              this.shadedFood(c, "sweet-2", 0, 0, Math.min(rim.rx * 0.76, rim.ry * 1.12), doneness, scorch);
              c.restore();
            }
          } else {
            const food = id === "red-red" ? "savory-11" : this.plan(r).parts[0].food;
            for (const [dx, dy] of [[-0.41, -0.25], [0.38, -0.14], [0, 0.32]]) {
              c.save();
              c.translate(rim.x + dx * rim.rx, rim.y + dy * rim.ry - turn * 11);
              c.scale(1, 1 - turn * 0.72);
              this.shadedFood(c, food, 0, 0, Math.min(rim.rx * 0.84, rim.ry * 1.18), doneness, scorch);
              c.restore();
            }
          }
          this.bubbles(c, rim, kind, time, d.heat);
          c.restore();
          this.vapor(c, rim, time, d.heat, scorch, kind, steamTint);
          return true;
        }

        // 3. STEAM (Abara & Cuscuz)
        if (kind === "steam") {
          if (vis === "cuscuz-steam") {
            const fit = this.cropFit("additional", 1, 2, x, y - 6, w, h);
            if (fit) {
              this.burner(c, fit, d.heat, time);
              this.blendCrop(c, "additional", 1, 2, 2, progress, x, y - 6, w, h);
              this.vapor(c, { x: 480, y: fit.y + fit.h * 0.28, rx: fit.w * 0.32, ry: 20 }, time, d.heat, 0, "steam", steamTint);
              return true;
            }
          }
          const rect = this.fit("empty-cookware", 2, x, y, w, h), rim = this.opening(rect, 2);
          this.burner(c, rect, d.heat, time);
          this.art(c, "empty-cookware", 2, x, y, w, h);
          c.save();
          this.surface(c, rim);
          c.clip();
          for (const dx of [-0.42, 0.42]) this.art(c, "complete-preparation", 13, rim.x + dx * rim.rx - rim.ry * 0.78, rim.y - rim.ry * 0.75, rim.ry * 1.56, rim.ry * 1.46);
          c.restore();
          this.vapor(c, rim, time, d.heat, 0, "steam", steamTint);
          return true;
        }

        // 4. SIMMER (Dedicated cookware + recipe-specific multi-frame pots)
        if (kind === "simmer") {
          const dedicatedMap = { "calulu-simmer": 0, "angu-simmer": 1, "moqueca-simmer": 2, "samp-simmer": 3 };
          if (dedicatedMap[vis] !== void 0) {
            const row = dedicatedMap[vis], frame = Math.min(3, Math.floor(progress * 4));
            const rect = this.fit("complete-cookware", row * 4 + frame, x, y, w, h), rim = this.opening(rect, 1);
            this.burner(c, rect, d.heat, time);
            this.art(c, "complete-cookware", row * 4 + frame, x, y, w, h);
            c.save();
            this.surface(c, rim);
            c.clip();
            this.bubbles(c, rim, kind, time, d.heat);
            c.restore();
            this.vapor(c, rim, time, d.heat, d.heat > 0.85 ? 0.35 : 0, kind, steamTint);
            return true;
          }
          const cropSimmer = {
            "caruru-simmer": ["extras", 0, 2, 3, true],
            "vatapa-simmer": ["additional", 2, 2, 3, false],
            "cocada-simmer": ["sweets", 1, 1, 2, true],
            "mungunza-simmer": ["sweets", 3, 0, 2, true],
            "pap-simmer": ["heat", 2, 1, 2, true],
            "chakalaka-simmer": ["heat", 3, 1, 3, true],
            "thieb-fish-simmer": ["batter", 3, 2, 3, true],
            "baiao-simmer": ["new-prep", 1, 0, 2, true],
            "muamba-simmer": ["new-prep", 3, 2, 3, true]
          }[vis];
          if (cropSimmer) {
            const [sheet, row, c0, c1, useBurner] = cropSimmer;
            const fit = this.cropFit(sheet, row, c1, x, y, w, h);
            if (fit) {
              if (useBurner) this.burner(c, fit, d.heat, time);
              this.blendCrop(c, sheet, row, c0, c1, progress, x, y, w, h);
              const rim = { x: fit.x + fit.w * 0.48, y: fit.y + fit.h * 0.38, rx: fit.w * 0.3, ry: fit.h * 0.17 };
              this.bubbles(c, rim, kind, time, d.heat);
              this.vapor(c, rim, time, d.heat, d.heat > 0.85 ? 0.35 : 0, kind, steamTint);
              return true;
            }
          }
          // Pot-based simmer with progressive doneness/color (red-red, thieb-rice, geelrys, malva-sauce)
          const rect = this.fit("empty-cookware", 1, x, y, w, h), rim = this.opening(rect, 1);
          this.burner(c, rect, d.heat, time);
          this.art(c, "empty-cookware", 1, x, y, w, h);
          c.save();
          this.surface(c, rim);
          c.clip();
          if (vis === "malva-sauce-simmer") {
            c.fillStyle = "#f6e5b8";
            this.surface(c, { ...rim, y: rim.y + rim.ry * 0.18, ry: rim.ry * 0.88 });
            c.fill();
            c.fillStyle = "rgba(255, 250, 232, 0.55)";
            this.surface(c, { x: rim.x - 10, y: rim.y + 4, rx: rim.rx * 0.45, ry: rim.ry * 0.35 });
            c.fill();
          } else {
            const food = vis === "thieb-rice-simmer" ? "savory-13" : vis === "redred-simmer" ? "savory-10" : this.plan(r).parts[0].food;
            this.shadedFood(c, food, rim.x, rim.y, Math.min(rim.rx * 1.48, rim.ry * 2.45), 0.25 + progress * 0.75, 0);
          }
          this.bubbles(c, rim, kind, time, d.heat);
          c.restore();
          this.vapor(c, rim, time, d.heat, d.heat > 0.85 ? 0.35 : 0, kind, steamTint);
          return true;
        }

        // 5. POUR (Authentic vessel + tilting ceramic pitcher)
        if (kind === "pour") {
          const fill = clamp(d.fill, 0, 1);
          if (vis === "malva-sauce-pour") {
            this.shadow(c, 480, 326, 112, 24, 0.24);
            const fit = this.blendCrop(c, "new-prep", 2, 2, 3, clamp(fill / 0.72, 0, 1), x, y + 6, w, h);
            const rim = fit ? { x: fit.x + fit.w * 0.5, y: fit.y + fit.h * 0.42, rx: fit.w * 0.34, ry: fit.h * 0.22 } : { x: 480, y: 260, rx: 85, ry: 40 };
            this.pourPitcher(c, rim, d, time, liquidColor, false);
            return true;
          }
          if (vis === "bobotie-pour") {
            this.shadow(c, 480, 326, 112, 24, 0.24);
            const fit = this.blendCrop(c, "sweets", 0, 1, 2, clamp(fill / 0.72, 0, 1), x, y + 6, w, h);
            const rim = fit ? { x: fit.x + fit.w * 0.5, y: fit.y + fit.h * 0.42, rx: fit.w * 0.34, ry: fit.h * 0.22 } : { x: 480, y: 260, rx: 85, ry: 40 };
            this.pourPitcher(c, rim, d, time, liquidColor, true);
            return true;
          }
          if (vis === "koesister-pour") {
            this.shadow(c, 480, 324, 110, 24, 0.22);
            const fit = this.blendCrop(c, "sweets", 2, 1, 2, clamp(fill / 0.72, 0, 1), x, y + 6, w, h);
            const rim = fit ? { x: fit.x + fit.w * 0.5, y: fit.y + fit.h * 0.44, rx: fit.w * 0.34, ry: fit.h * 0.22 } : { x: 480, y: 260, rx: 85, ry: 40 };
            this.pourPitcher(c, rim, d, time, liquidColor, true);
            return true;
          }
          if (vis === "moqueca-pour") {
            this.shadow(c, 480, 326, 112, 24, 0.24);
            const rect = this.art(c, "complete-cookware", 8 + (fill > 0.38 ? 1 : 0), x, y + 6, w, h);
            const rim = rect ? this.opening(rect, 1) : { x: 480, y: 255, rx: 80, ry: 40 };
            this.pourPitcher(c, rim, d, time, liquidColor, false);
            return true;
          }
          const cropPour = {
            "cuscuz-pour": ["additional", 1, 0, 1],
            "mungunza-pour": ["sweets", 3, 0, 1],
            "rice-pour": ["extras", 1, 1, 2],
            "angu-pour": ["new-prep", 0, 0, 0],
            "malva-milk": ["new-prep", 2, 0, 0],
            "muamba-pour": ["new-prep", 3, 2, 2],
            "pap-pour": ["heat", 2, 0, 0],
            "funge-pour": ["heat", 2, 0, 0],
            "cocada-pour": ["sweets", 1, 0, 1],
            "vatapa-pour": ["additional", 2, 1, 2]
          }[vis];
          if (cropPour) {
            const [sheet, row, c0, c1] = cropPour;
            this.shadow(c, 480, 326, 104, 24, 0.22);
            const fit = this.blendCrop(c, sheet, row, c0, c1, clamp(fill / 0.72, 0, 1), x, y + 8, w, h);
            const rim = fit ? { x: fit.x + fit.w * 0.5, y: fit.y + fit.h * 0.42, rx: fit.w * 0.32, ry: fit.h * 0.2 } : { x: 480, y: 255, rx: 80, ry: 38 };
            this.pourPitcher(c, rim, d, time, liquidColor, goldenJug);
            return true;
          }
          if (vis === "dough-pour") {
            this.shadow(c, 480, 328, 95, 24, 0.22);
            const rect = this.art(c, "complete-preparation", 8, x, y + 6, w, h);
            const rim = rect ? { x: rect.x + rect.w * 0.5, y: rect.y + rect.h * 0.4, rx: rect.w * 0.34, ry: rect.h * 0.18 } : { x: 480, y: 255, rx: 74, ry: 34 };
            this.pourPitcher(c, rim, d, time, liquidColor, false);
            return true;
          }
          if (vis === "samp-pour") {
            this.shadow(c, 480, 326, 110, 24, 0.22);
            const rect = this.art(c, "complete-cookware", 12, x, y + 6, w, h);
            const rim = rect ? this.opening(rect, 1) : { x: 480, y: 255, rx: 80, ry: 38 };
            this.pourPitcher(c, rim, d, time, liquidColor, false);
            return true;
          }
          const rect = this.fit("empty-cookware", 1, x, y + 6, w, h), rim = this.opening(rect, 1);
          this.shadow(c, 480, 330, 100, 22, 0.22);
          this.art(c, "empty-cookware", 1, x, y + 6, w, h);
          c.save();
          this.surface(c, rim);
          c.clip();
          c.fillStyle = liquidColor;
          this.surface(c, { x: rim.x, y: rim.y + rim.ry * (0.67 - fill * 0.45), rx: rim.rx * (0.42 + fill * 0.58), ry: rim.ry * (0.12 + fill * 0.69) });
          c.fill();
          c.restore();
          this.pourPitcher(c, rim, d, time, liquidColor, goldenJug);
          return true;
        }

        // 6. LAYER (Authentic vessel: ceramic baking dish, cuscuzeira, terracotta pot, clay pot)
        if (kind === "layer") {
          const placedCount = d.placed.length;
          const isBakingDish = vis === "bobotie-layer" || vis === "malva-layer";
          if (vis === "cuscuz-layer") {
            this.shadow(c, 480, 316, 86, 20, 0.22);
            this.cropArt(c, "additional", 1, 2, x, y - 6, w, h);
            if (placedCount) {
              c.save();
              c.globalAlpha = 0.25 + placedCount * 0.25;
              this.cropArt(c, "additional", 1, 1, x + 70, y + 20, w - 140, h - 90);
              c.restore();
            }
            return true;
          }
          if (isBakingDish) {
            this.shadow(c, 480, 312, 108, 22, 0.22);
            if (placedCount >= 3) {
              this.cropArt(c, vis === "malva-layer" ? "new-prep" : "sweets", vis === "malva-layer" ? 2 : 0, 1, x + 10, y - 6, w - 20, h);
              return true;
            }
            const rect = this.art(c, "empty-cookware", 3, x, y - 8, w, h);
            const rim = this.opening(rect, 3);
            c.save();
            this.surface(c, rim);
            c.clip();
            const mats = this.materials(r);
            for (const [i, idx] of d.placed.entries()) {
              const drop = i === placedCount - 1 && !V.settings.reducedMotion ? d.animation * 65 : 0;
              this.drawMatSprite(c, mats[idx], rim.x + (i - 1) * rim.rx * 0.45 - 48, rim.y - 38 - drop, 96, 76);
            }
            c.restore();
            return true;
          }
          if (vis === "muamba-layer") {
            this.shadow(c, 480, 316, 104, 22, 0.22);
            this.blendCrop(c, "new-prep", 3, 1, 2, placedCount / 3, x, y - 8, w, h);
            return true;
          }
          if (vis === "moqueca-layer") {
            this.shadow(c, 480, 316, 106, 22, 0.22);
            this.art(c, "complete-cookware", 8, x, y - 8, w, h);
            return true;
          }
          if (vis === "calulu-layer") {
            this.shadow(c, 480, 316, 106, 22, 0.22);
            this.art(c, "complete-cookware", 0, x, y - 8, w, h);
            return true;
          }
          const rect = this.art(c, "empty-cookware", 1, x, y - 8, w, h), rim = this.opening(rect, 1);
          const mats = this.materials(r);
          c.save();
          this.surface(c, rim);
          c.clip();
          for (const [i, idx] of d.placed.entries()) {
            const drop = i === placedCount - 1 && !V.settings.reducedMotion ? d.animation * 68 : 0;
            this.drawMatSprite(c, mats[idx], rim.x + (i - 1) * rim.rx * 0.46 - 40, rim.y - 38 + i * 4 - drop, 80, 74);
          }
          c.restore();
          return true;
        }

        // 7. SCALE (Whole fish with smooth per-zone clean reveal)
        if (kind === "scale") {
          this.shadow(c, 480, 304, 134, 24, 0.22);
          if (progress >= 1) {
            this.art(c, "complete-preparation", 1, x, y, w, h);
            return true;
          }
          const rect = this.art(c, "complete-preparation", 0, x, y, w, h);
          for (const [index, z] of this.fishZones().entries()) {
            if (!d.zones[index]) continue;
            c.save();
            c.beginPath();
            c.rect(z.x, z.y, z.w + 0.5, z.h + 0.5);
            c.clip();
            const clean = Art["complete-preparation"].frames[1], image = this.images["complete-preparation"];
            if (image?.naturalWidth) c.drawImage(image, clean.x, clean.y, clean.w, clean.h, rect.x, rect.y, rect.w, rect.h);
            c.restore();
          }
          return true;
        }

        // 8. FOLD (Banana leaf with live interactive folding flap)
        if (kind === "fold") {
          this.shadow(c, 480, 320, 128, 24, 0.2);
          if (progress >= 1) {
            this.art(c, "complete-preparation", 13, x, y + bounce, w, h);
            return true;
          }
          const rect = this.art(c, "complete-preparation", 12, x, y, w, h);
          const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
          for (const index of d.placed) {
            const [cx, cy] = corners[index], px = rect.x + rect.w * (cx ? 0.82 : 0.18), py = rect.y + rect.h * (cy ? 0.8 : 0.2);
            c.save();
            const flap = c.createLinearGradient(px, py, 480, 266);
            flap.addColorStop(0, "#5c853c");
            flap.addColorStop(1, "#82ab55");
            c.fillStyle = flap;
            c.strokeStyle = "#34592c";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(480 + (cx ? 42 : -42), 266);
            c.lineTo(480, 266 + (cy ? 32 : -32));
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
          }
          if (d.dragFold) {
            const [cx, cy] = corners[d.dragFold.corner], px = rect.x + rect.w * (cx ? 0.82 : 0.18), py = rect.y + rect.h * (cy ? 0.8 : 0.2);
            c.save();
            c.fillStyle = "rgba(124, 168, 78, 0.88)";
            c.strokeStyle = "#e8d68b";
            c.lineWidth = 2.2;
            c.beginPath();
            c.moveTo(px, py);
            c.lineTo(d.dragFold.x, d.dragFold.y);
            c.lineTo((px + 480) / 2, (py + 266) / 2 + (cy ? 18 : -18));
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
          }
          return true;
        }

        // 9. SHAPE (Dish-matched dough/mixture + formed portions)
        if (kind === "shape") {
          this.shadow(c, 372, 314, 72, 18, 0.2);
          this.shadow(c, 550, 314, 90, 20, 0.18);
          c.save();
          c.globalAlpha = 1 - d.progress * 0.65;
          if (vis === "cocada-shape") this.cropArt(c, "sweets", 1, 2, x - 26, y - 4, w * 0.58, h);
          else if (vis === "koesister-shape") this.cropArt(c, "extras", 3, 3, x - 26, y - 4, w * 0.58, h);
          else if (vis === "angu-shape") this.cropArt(c, "new-prep", 0, 2, x - 26, y - 4, w * 0.58, h);
          else if (vis === "acaraje-shape") this.cropArt(c, "batter", 0, 3, x - 26, y - 4, w * 0.58, h);
          else this.art(c, "complete-preparation", 11, x - 22, y - 4, w * 0.58, h);
          c.restore();
          const food = vis === "acaraje-shape" ? "sweet-2" : this.plan(r).parts[0].food;
          for (let i = 0; i < d.placed.length; i++) {
            const targetX = 508 + i % 2 * 70, targetY = i === 2 ? 298 : 230;
            if (vis === "angu-shape") this.cropArt(c, "new-prep", 0, 3, 470, 178, 180, 165);
            else this.shadedFood(c, food, targetX, targetY - (i === d.placed.length - 1 ? bounce : 0), 76, vis === "cocada-shape" ? 0.9 : 0.12, 0);
          }
          return true;
        }

        // 10. CUT (Onion, pure Okra, Plantain) — crisp non-ghostly stage transitions
        if (kind === "cut") {
          this.shadow(c, 480, 326, 108, 22, 0.2);
          if (vis === "okra-cut") return !!this.cropArt(c, "extras", 0, progress < 0.35 ? 0 : progress < 0.76 ? 1 : 2, x, y + bounce, w, h);
          if (vis === "plantain-cut") return !!this.cropArt(c, "additional", 0, progress < 0.52 ? 1 : 2, x, y + bounce, w, h);
          // Onion: whole -> halved -> chopped cubes!
          if (progress < 0.35) return !!this.art(c, "complete-preparation", 2, x, y + bounce, w, h);
          if (progress < 0.72) return !!this.cropArt(c, "prep", 1, 2, x, y + bounce, w, h);
          return !!this.art(c, "complete-preparation", 3, x, y + bounce, w, h);
        }

        // 11. GRATE / PEEL (Coconut vs Plantain) — crisp transitions
        if (kind === "grate") {
          this.shadow(c, 480, 326, 104, 22, 0.2);
          if (vis === "plantain-peel") return !!this.cropArt(c, "additional", 0, progress < 0.5 ? 0 : 1, x, y + bounce, w, h);
          if (progress < 0.32) return !!this.art(c, "complete-preparation", 4, x, y + bounce, w, h);
          if (progress < 0.68) return !!this.cropArt(c, "prep", 2, 2, x, y + bounce, w, h);
          return !!this.art(c, "complete-preparation", 5, x, y + bounce, w, h);
        }

        // 12. WASH (Beans, Fish, Okra, Corn, Samp, Rice, Calulu greens)
        if (kind === "wash") {
          this.shadow(c, 480, 326, 106, 22, 0.18);
          if (vis === "okra-wash") this.cropArt(c, "extras", 0, 0, x, y + bounce, w, h);
          else if (vis === "corn-wash") this.cropArt(c, "sweets", 3, 0, x, y + bounce, w, h);
          else if (vis === "samp-wash") this.blendCrop(c, "extras", 2, 0, 1, progress, x, y + bounce, w, h);
          else if (vis === "rice-wash") this.blendCrop(c, "extras", 1, 0, 1, progress, x, y + bounce, w, h);
          else if (vis === "calulu-wash") this.cropArt(c, "additional", 3, 0, x, y + bounce, w, h);
          else if (vis === "clean-fish") this.art(c, "complete-preparation", 1, x, y + bounce, w, h);
          else this.blendCrop(c, "prep", 3, 0, 3, progress, x, y + bounce, w, h);
          if (d.phase === "work") {
            c.save();
            c.strokeStyle = "rgba(130, 210, 218, 0.72)";
            c.lineWidth = 2.2;
            for (let n = 0; n < 3; n++) {
              const phase = V.settings.reducedMotion ? n * 0.3 : (time * 0.75 + n / 3) % 1;
              c.beginPath();
              c.ellipse(480, 278, 42 + phase * 58, 14 + phase * 24, 0, 0, Math.PI * 2);
              c.stroke();
            }
            c.restore();
          }
          return true;
        }

        // 13. GRIND (Beans, Peanuts/Cashews, Cape Malay Spices, Herbs)
        if (kind === "grind") {
          this.shadow(c, 480, 326, 98, 22, 0.22);
          if (vis === "nuts-grind") return !!this.blendCrop(c, "additional", 2, 0, 1, progress, x, y + bounce, w, h);
          if (vis === "spices-grind") return !!this.blendCrop(c, "extras", 3, 0, 2, progress, x, y + bounce, w, h);
          if (vis === "herbs-grind") return !!this.art(c, "complete-preparation", 10, x, y + bounce, w, h);
          return !!this.blendCrop(c, "batter", 0, 0, 2, progress, x, y + bounce, w, h);
        }

        // 14. KNEAD (Dough with tactile squash & stretch)
        if (kind === "knead") {
          this.shadow(c, 480, 324, 108, 22, 0.2);
          c.save();
          if (d.animation > 0 && !V.settings.reducedMotion) {
            c.translate(480, 268);
            c.scale(1 + Math.sin(d.animation * 16) * 0.06, 1 - Math.sin(d.animation * 16) * 0.06);
            c.translate(-480, -268);
          }
          if (vis === "spiced-knead") this.cropArt(c, "extras", 3, 3, x, y + bounce, w, h);
          else this.art(c, "complete-preparation", 11, x, y + bounce, w, h);
          c.restore();
          return true;
        }

        // 15. SEASON (Fish+lime, Mungunza+cinnamon, Koesister+coconut, Baiao+cheese, Geelrys+turmeric, Muamba+spices)
        if (kind === "season") {
          this.shadow(c, 480, 326, 108, 22, 0.2);
          if (vis === "fish-season") this.blendCrop(c, "batter", 3, 0, 1, progress, x, y, w, h);
          else if (vis === "mungunza-season") this.blendCrop(c, "sweets", 3, 2, 3, progress, x, y, w, h);
          else if (vis === "koesister-season") this.blendCrop(c, "sweets", 2, 1, 3, progress, x, y, w, h);
          else if (vis === "baiao-season") this.blendCrop(c, "new-prep", 1, 2, 3, progress, x, y, w, h);
          else if (vis === "muamba-season") this.cropArt(c, "new-prep", 3, 0, x, y, w, h);
          else if (vis === "geelrys-season") {
            this.shadedCrop(c, "extras", 1, 3, x, y, w, h, 0, "#f2b824", progress * 0.52);
          } else {
            this.food(c, this.plan(r).parts[0].food, 480, 260, 210 * this.visualScale);
          }
          // Persistent landed spice/herb/coconut flecks
          for (const sp of d.seasonSpots || []) {
            for (let n = 0; n < 10; n++) {
              const a = n * 2.399, rad = 6 + (n % 4) * 5.5;
              c.fillStyle = sp.colors[n % sp.colors.length];
              c.beginPath();
              c.arc(sp.x + Math.cos(a) * rad, sp.y + Math.sin(a) * rad * 0.72, 2.5, 0, Math.PI * 2);
              c.fill();
            }
          }
          return true;
        }

        // 16. STIR (Recipe-accurate bowls & skillets)
        if (kind === "stir") {
          this.shadow(c, 480, 326, 108, 22, 0.2);
          const cropStir = {
            "bean-batter": ["batter", 0, 2, 3],
            "caruru-stir": ["extras", 0, 2, 3],
            "vatapa-stir": ["additional", 2, 1, 2],
            "cocada-stir": ["sweets", 1, 0, 1],
            "cuscuz-stir": ["additional", 1, 0, 1],
            "mungunza-stir": ["sweets", 3, 1, 2],
            "pap-stir": ["heat", 2, 0, 2],
            "funge-stir": ["heat", 2, 0, 2],
            "chakalaka-stir": ["heat", 3, 0, 1],
            "bobotie-stir": ["sweets", 0, 0, 1],
            "angu-stir1": ["new-prep", 0, 0, 1],
            "angu-stir2": ["new-prep", 0, 1, 2],
            "baiao-stir": ["new-prep", 1, 1, 2],
            "malva-batter": ["new-prep", 2, 0, 0],
            "muamba-stir": ["new-prep", 3, 0, 1]
          }[vis];
          if (vis === "samp-stir") return !!this.art(c, "complete-cookware", 14 + (progress > 0.5 ? 1 : 0), x, y + bounce, w, h);
          if (vis === "dende-batter") {
            const rect = this.art(c, "complete-preparation", 9, x, y + bounce, w, h);
            if (rect && progress > 0.04) {
              c.save();
              c.fillStyle = "rgba(218, 104, 24, " + (progress * 0.52) + ")";
              c.beginPath();
              c.ellipse(rect.x + rect.w * 0.5, rect.y + rect.h * 0.44, rect.w * 0.34, rect.h * 0.21, 0, 0, Math.PI * 2);
              c.fill();
              c.restore();
            }
            return true;
          }
          if (cropStir) return !!this.blendCrop(c, cropStir[0], cropStir[1], cropStir[2], cropStir[3], progress, x, y + bounce, w, h);
          return !!this.art(c, "complete-preparation", 9, x, y + bounce, w, h);
        }

        // Fallback
        return !!this.art(c, "complete-preparation", 9, x, y + bounce, w, h);
      },
      // --- ILLUSTRATED CANVAS UTENSILS ---
      drawUtensil(c, r) {
        const d = r.data, s = K.step(r);
        if (d.phase !== "work" || heat.has(s.kind) || s.kind === "pour" || s.kind === "plate" || s.kind === "layer" || s.kind === "shape") return;
        const active = !!(d.stroke || d.animation > 0), waiting = s.kind === "cut" && !active;
        const showHover = waiting || d.hover?.active && d.hover.x > 190 && d.hover.x < 770 && d.hover.y > 105 && d.hover.y < 415;
        if (!active && !showHover) return;
        const tool = active ? d.tool : waiting ? { x: K.point(r).x + (d.sway || 0), y: 214 } : d.hover;
        c.save();
        c.globalAlpha = active || waiting ? 0.98 : 0.62;
        c.translate(tool.x, tool.y);
        if (s.kind === "cut") {
          c.rotate(active ? -0.22 : -0.35);
          // Chef knife handle (walnut + brass rivets)
          this.rounded(c, -7, -6, 14, 54, "#6b4222", "#341e0d", 5, 1.8);
          c.fillStyle = "#e6c373";
          c.beginPath();
          c.arc(0, 12, 2.3, 0, Math.PI * 2);
          c.arc(0, 28, 2.3, 0, Math.PI * 2);
          c.fill();
          // Bolster
          c.fillStyle = "#bcc8c2";
          c.fillRect(-8, -11, 16, 7);
          // Curved steel blade
          c.fillStyle = "#dce5e0";
          c.strokeStyle = "#3a5248";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-7, -11);
          c.lineTo(-7, -72);
          c.quadraticCurveTo(22, -58, 24, -11);
          c.closePath();
          c.fill();
          c.stroke();
          // Gleaming edge highlight
          c.strokeStyle = "#ffffff";
          c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(18, -14);
          c.quadraticCurveTo(17, -46, -1, -64);
          c.stroke();
        } else if (s.kind === "scale") {
          c.rotate(0.2);
          this.rounded(c, -6, 0, 12, 46, "#8c572b", "#452910", 5, 1.8);
          this.rounded(c, -12, -30, 24, 32, "#cbd8d4", "#3d554c", 4, 1.8);
          c.fillStyle = "#6a8078";
          for (let ry = -24; ry <= -8; ry += 7) for (let rx = -6; rx <= 6; rx += 6) {
            c.beginPath();
            c.arc(rx, ry, 1.6, 0, Math.PI * 2);
            c.fill();
          }
        } else if (s.kind === "stir") {
          const rot = Math.atan2(tool.y - 266, tool.x - 480) + Math.PI * 0.5;
          c.rotate(rot * 0.35 - 0.3);
          this.rounded(c, -5, -4, 10, 62, "#a36d38", "#4d2f14", 5, 1.8);
          c.fillStyle = "#c88d50";
          c.strokeStyle = "#523215";
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(0, -18, 14, 21, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.fillStyle = "rgba(255, 236, 194, 0.38)";
          c.beginPath();
          c.ellipse(-4, -22, 5, 10, -0.2, 0, Math.PI * 2);
          c.fill();
        } else if (s.kind === "grind") {
          c.rotate(-0.28);
          c.fillStyle = "#8a7866";
          c.strokeStyle = "#3f362d";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-7, -36);
          c.lineTo(7, -36);
          c.lineTo(13, 18);
          c.quadraticCurveTo(0, 28, -13, 18);
          c.closePath();
          c.fill();
          c.stroke();
        } else if (s.kind === "grate") {
          c.rotate(-0.18);
          if (s.visual === "plantain-peel") {
            // Paring peeler
            this.rounded(c, -5, 4, 10, 44, "#7a4c25", "#38200d", 5, 1.8);
            c.strokeStyle = "#d5e0dc";
            c.lineWidth = 3.5;
            c.beginPath();
            c.moveTo(-9, -22);
            c.lineTo(-9, 4);
            c.lineTo(9, 4);
            c.lineTo(9, -22);
            c.stroke();
            c.strokeStyle = "#eef7f3";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-9, -15);
            c.lineTo(9, -15);
            c.stroke();
          } else {
            // Metal grater
            this.rounded(c, -16, -24, 32, 46, "#ccd6d1", "#425850", 5, 1.8);
            c.fillStyle = "#5b7168";
            for (let gy = -16; gy <= 12; gy += 9) for (let gx = -9; gx <= 9; gx += 9) c.fillRect(gx - 2, gy - 2, 4, 4);
          }
        } else if (s.kind === "season") {
          // Spice shaker / pinch glow
          c.fillStyle = "rgba(255, 226, 138, 0.3)";
          c.beginPath();
          c.arc(0, 0, 18, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = "#ffe596";
          c.lineWidth = 2;
          c.stroke();
        } else if (s.kind === "wash") {
          c.strokeStyle = "#a8e6f0";
          c.lineWidth = 2.4;
          c.beginPath();
          c.arc(0, 0, 16, 0, Math.PI * 2);
          c.stroke();
        }
        c.restore();
      },
      // --- INTERACTIVE GAUGES & BOTTOM PROGRESS ---
      drawBottomProgress(c, progress, done, label) {
        const p = clamp(progress, 0, 1);
        this.rounded(c, 224, 480, 512, 16, "#16352c", "#6f9681", 8, 1.6);
        if (p > 0.005) {
          const fill = c.createLinearGradient(226, 0, 734, 0);
          fill.addColorStop(0, done ? "#7ed194" : "#d89f43");
          fill.addColorStop(1, done ? "#b6f0c0" : "#f7dc84");
          this.rounded(c, 226, 482, Math.max(12, 508 * p), 12, fill, null, 6);
        }
        this.text(c, label, 480, 514, 13.5, "#f9ebc4");
      },
      drawGuidesAndGauges(c, r) {
        const d = r.data, s = K.step(r), time = V.settings.reducedMotion ? 0 : d.t;
        const right = V.DuoChallenges.isChild && +new URLSearchParams(location.search).get("player") === 1;

        if (["stir", "grind", "wash"].includes(s.kind) && d.phase === "work") {
          c.save();
          c.strokeStyle = "rgba(249, 219, 132, 0.55)";
          c.lineWidth = 3;
          c.setLineDash([8, 8]);
          c.beginPath();
          c.ellipse(480, 266, 136, 92, 0, 0, Math.PI * 2);
          c.stroke();
          c.setLineDash([]);
          // Luminous circular progress arc
          if (d.progress > 0.01) {
            c.strokeStyle = "#8ae0a2";
            c.lineWidth = 4.2;
            c.beginPath();
            c.ellipse(480, 266, 136, 92, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(d.progress, 0, 1));
            c.stroke();
          }
          // Animated orbiting guide bead + next cardinal key pill
          const orb = time * 2.2 - Math.PI / 2;
          const ox = 480 + Math.cos(orb) * 136, oy = 266 + Math.sin(orb) * 92;
          c.fillStyle = "#ffe58f";
          c.beginPath();
          c.arc(ox, oy, 6, 0, Math.PI * 2);
          c.fill();
          const nextDir = d.pattern % 4;
          const cardinals = [
            [480, 162, right ? "\u2191" : "W"],
            [628, 266, right ? "\u2192" : "D"],
            [480, 370, right ? "\u2193" : "S"],
            [332, 266, right ? "\u2190" : "A"]
          ];
          cardinals.forEach(([kx, ky, kl], idx) => {
            const isNext = idx === nextDir;
            this.rounded(c, kx - 15, ky - 13, 30, 26, isNext ? "#f7d472" : "rgba(25, 62, 50, 0.72)", isNext ? "#fff6d1" : "#80a691", 8, isNext ? 2 : 1.2);
            this.text(c, kl, kx, ky, 12, isNext ? "#1d3d31" : "#d8ebd5");
          });
          c.restore();
        }

        if (["grate", "knead"].includes(s.kind) && d.phase === "work") {
          const wantUp = d.lastDirection === 2 || d.lastDirection === -1;
          const bob = Math.sin(time * 5.2) * 5;
          for (const sideX of [316, 644]) {
            this.rounded(c, sideX - 20, 198 + (wantUp ? -bob : 0), 40, 34, wantUp ? "#f7d472" : "rgba(25, 62, 50, 0.65)", wantUp ? "#fff6d1" : "#7fa591", 9, wantUp ? 2.2 : 1.3);
            this.text(c, right ? "\u2191" : "\u2191 W", sideX, 215 + (wantUp ? -bob : 0), 12.5, wantUp ? "#1d3d31" : "#cfe3cf");
            this.rounded(c, sideX - 20, 294 + (!wantUp ? bob : 0), 40, 34, !wantUp ? "#f7d472" : "rgba(25, 62, 50, 0.65)", !wantUp ? "#fff6d1" : "#7fa591", 9, !wantUp ? 2.2 : 1.3);
            this.text(c, right ? "\u2193" : "\u2193 S", sideX, 311 + (!wantUp ? bob : 0), 12.5, !wantUp ? "#1d3d31" : "#cfe3cf");
          }
          this.rounded(c, 366, 368, 228, 24, "rgba(24, 58, 47, 0.88)", "#e6cf94", 12, 1.4);
          this.text(c, s.visual === "plantain-peel" ? "ALTERNE \u2191 \u2193 PARA DESCASCAR" : s.kind === "knead" ? "ALTERNE \u2191 \u2193 PARA SOVAR" : "ALTERNE \u2191 \u2193 PARA RALAR", 480, 380, 11.5, "#fff2cf");
        }

        if (s.kind === "scale" && d.phase === "work") this.drawFishMarks(c, r);

        if (s.kind === "cut" && d.phase === "work") {
          const x = K.point(r).x, cuts = Math.round(d.progress * 5);
          const slide = Math.sin(time * 5) * 6;
          c.save();
          c.strokeStyle = "rgba(255, 244, 178, 0.92)";
          c.lineWidth = 4.5;
          c.setLineDash([8, 6]);
          c.beginPath();
          c.moveTo(x, 166);
          c.lineTo(x, 352);
          c.stroke();
          c.setLineDash([]);
          this.rounded(c, x - 16, 134 + slide, 32, 26, "#1f4f3f", "#ffe38c", 8, 2);
          this.text(c, "\u2193", x, 147 + slide, 18, "#fff4cf");
          this.rounded(c, 415, 368, 130, 24, "rgba(24, 58, 47, 0.88)", "#e6cf94", 12, 1.4);
          this.text(c, cuts + "/5 CORTES", 480, 380, 11.5, "#fff2cf");
          c.restore();
        }

        if (s.kind === "fold" && d.phase === "work") {
          const p = K.point(r), pulse = Math.sin(time * 4.5) * 3;
          c.save();
          c.strokeStyle = "#f7d472";
          c.lineWidth = 3.2;
          c.setLineDash([7, 5]);
          c.beginPath();
          c.moveTo(p.x, p.y);
          c.lineTo(480, 266);
          c.stroke();
          c.setLineDash([]);
          c.fillStyle = "rgba(247, 212, 114, 0.25)";
          c.beginPath();
          c.arc(p.x, p.y, 26 + pulse, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = "#ffe896";
          c.lineWidth = 3.2;
          c.stroke();
          const keyLabel = (right ? ["\u2191", "\u2192", "\u2193", "\u2190"] : ["W", "D", "S", "A"])[d.placed.length % 4];
          this.text(c, keyLabel, p.x, p.y, 14, "#1e3d31");
          c.restore();
        }

        if (s.kind === "season" && d.phase === "work") {
          const pulse = Math.sin(time * 4.8) * 2.5;
          for (const [i, p] of K.seasonSpots.entries()) {
            const done = d.placed.includes(i);
            c.save();
            c.fillStyle = done ? "rgba(130, 207, 149, 0.24)" : "rgba(248, 214, 114, 0.26)";
            c.strokeStyle = done ? "#8ce0a0" : "#ffe596";
            c.lineWidth = done ? 2.4 : 3.4;
            c.beginPath();
            c.arc(p.x, p.y, done ? 20 : 25 + pulse, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            this.rounded(c, p.x - 12, p.y - 11, 24, 22, done ? "#2f6b4b" : "#1e473a", done ? "#aef2be" : "#ffe69c", 11, 1.5);
            this.text(c, done ? "\u2713" : String(i + 1), p.x, p.y, 12.5, "#fff6d6");
            c.restore();
          }
        }

        if (["shape", "layer"].includes(s.kind) && d.phase === "work") {
          if (d.dragMat) {
            c.save();
            c.strokeStyle = "#ffe58c";
            c.fillStyle = "rgba(255, 229, 140, 0.14)";
            c.lineWidth = 3;
            c.setLineDash([7, 5]);
            c.beginPath();
            c.ellipse(480, 260, 126, 78, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
            c.setLineDash([]);
            c.restore();
          }
          this.drawMaterials(c, r);
        }

        const zones = s.kind === "pour" && K.pourZones(r);
        if (zones) this.drawChoices(c, zones, clamp(d.fill, 0, 1), 1, 294, 408, 372, 30, d.pouring ? "solte na medida do pedido" : "segure na tigela ou E");
        // Interactive POUR measuring gauge
        if (s.kind === "pour" && !zones) {
          const fill = clamp(d.fill, 0, 1), inZone = fill >= 0.55 && fill <= 0.78, exact = fill >= 0.62 && fill <= 0.71;
          const liquidColor = s.liquid || K.recipe(r).palette?.liquid || "#88d0dc";
          this.rounded(c, 294, 412, 372, 32, "#1c3c33", "#e8d6a3", 10, 2);
          // Green target zone + golden exact center
          this.rounded(c, 294 + 372 * 0.55, 414, 372 * 0.23, 28, inZone ? "#64bd82" : "#4b8c67", null, 4);
          c.fillStyle = "rgba(255, 238, 150, 0.45)";
          c.fillRect(294 + 372 * 0.62, 414, 372 * 0.09, 28);
          if (fill > 0.005) this.rounded(c, 296, 429, Math.max(8, 368 * fill), 12, liquidColor, null, 5);
          // Marker needle
          this.rounded(c, 294 + 372 * fill - 3, 408, 6, 40, inZone ? "#b7ffca" : "#fff1b8", "#1c3d32", 3, 1.4);
          this.rounded(c, 344, 449, 272, 22, inZone ? "#246644" : "rgba(24, 58, 47, 0.92)", inZone ? "#a6f0b8" : "#e5cc8e", 11, 1.5);
          this.text(c, exact ? "\u2605 MEDIDA EXATA! SOLTE AGORA" : inZone ? "\u2713 NA FAIXA VERDE! SOLTE AGORA" : d.pouring ? "DESPEJANDO\u2026 PARE NO VERDE" : "SEGURE NA TIGELA OU PRESSIONE E", 480, 460, 11.5, inZone ? "#e4ffea" : "#fff2cf");
        }

        // Interactive HEAT / STOVE / OVEN slider gauge
        if (heat.has(s.kind)) {
          const good = d.heat >= 0.36 && d.heat <= 0.69, sweet = d.heat >= 0.45 && d.heat <= 0.6, warmHigh = d.heat > 0.69 && d.heat <= 0.79, hot = d.heat > 0.79;
          // Left/right clickable minus & plus buttons right on the counter
          this.rounded(c, 250, 411, 34, 32, "#1f473b", "#e8d39b", 8, 1.8);
          this.text(c, "\u2212", 267, 427, 20, "#fff2cf");
          this.rounded(c, 676, 411, 34, 32, "#1f473b", "#e8d39b", 8, 1.8);
          this.text(c, "+", 693, 427, 20, "#fff2cf");
          // Temperature bar track
          this.rounded(c, 293, 411, 374, 32, "#19352e", "#edd9a2", 10, 2);
          // Cold / ideal / hot color zones
          c.save();
          c.beginPath();
          c.roundRect(295, 413, 370, 28, 8);
          c.clip();
          c.fillStyle = "#33697a";
          c.fillRect(295, 413, 370 * 0.36, 28);
          c.fillStyle = good ? "#5db87e" : "#498f66";
          c.fillRect(295 + 370 * 0.36, 413, 370 * 0.33, 28);
          c.fillStyle = "rgba(255, 236, 145, 0.48)";
          c.fillRect(295 + 370 * 0.45, 413, 370 * 0.15, 28);
          c.fillStyle = "#c96234";
          c.fillRect(295 + 370 * 0.69, 413, 370 * 0.31, 28);
          c.restore();
          // Draggable brass handle knob
          const kx = 293 + 374 * clamp(d.heat, 0, 1);
          this.rounded(c, kx - 7, 406, 14, 42, sweet ? "#fff3a6" : hot ? "#ff9b70" : warmHigh ? "#ffd28a" : "#f7e2a8", "#203d33", 6, 2);
          // Crisp status pill
          const word = s.kind === "bake" ? "FORNO" : s.kind === "steam" ? "VAPOR" : "FOGO";
          const status = d.scorch >= 1
            ? "QUEIMOU \xB7 VOLTE AO VERDE"
            : hot
              ? "ALTO DEMAIS! ABAIXE O " + word
              : warmHigh
                ? word + " UM POUCO ALTO \xB7 ABAIXE"
                : sweet
                  ? "\u2605 " + word + " NO PONTO IDEAL"
                  : good
                    ? "\u2713 " + word + " NA FAIXA VERDE"
                    : word + " FRACO \xB7 ARRASTE OU USE A/D";
          const pillFill = hot || d.scorch >= 1 ? "#7a2c1d" : warmHigh ? "#874e1e" : good ? "#225c42" : "rgba(24, 58, 47, 0.92)";
          const pillStroke = hot || d.scorch >= 1 ? "#ffb394" : warmHigh ? "#ffd699" : good ? "#a7f0ba" : "#e5cc8e";
          this.rounded(c, 332, 449, 296, 22, pillFill, pillStroke, 11, 1.5);
          this.text(c, status, 480, 460, 11.5, "#fff4d6");
          // Pulsing FLIP callout in fry steps
          if (s.kind === "fry" && d.cooked >= 0.42 && !d.flipped && !(d.scorch >= 1)) {
            const pulse = Math.sin(time * 6) * 3;
            this.rounded(c, 344, 358 + pulse, 272, 34, "#1e5942", "#ffe388", 12, 2.5);
            this.text(c, "\u21BB VIRAR AGORA! \xB7 " + (right ? "ENTER" : "E") + " OU TOQUE", 480, 375 + pulse, 14, "#fff4c6");
          }
        }
      },
      // Three labelled measures: the order says which one, the gauge never does.
      drawChoices(c, zones, value, limit, x, y, w, h, help) {
        this.rounded(c, x, y, w, h, "#17322b", "#e8d6a3", 10, 2);
        const at = (n) => x + 3 + (w - 6) * n / limit, tones = ["#6fb3c9", "#e7b64f", "#d9743f"];
        zones.forEach((z, i) => {
          const inside = value >= z.from && value <= z.to;
          this.rounded(c, at(z.from), y + 3, at(z.to) - at(z.from), h - 6, tones[i], inside ? "#fffbe6" : null, 6, 2.5);
          this.text(c, z.label, (at(z.from) + at(z.to)) / 2, y + h / 2, 12.5, "#142b25", "center", "700");
        });
        this.rounded(c, at(clamp(value, 0, limit)) - 3, y - 6, 6, h + 12, "#fffbe6", "#17322b", 3, 1.6);
        this.text(c, help, x + w / 2, y + h + 17, 12, "#fff2cf", "center", "600");
      },
      drawStage(c, r) {
        this.ensure(r);
        if (K.step(r).kind === "plate") return this.drawServing(c, r);
        const d = r.data, s = K.step(r), time = V.settings.reducedMotion ? 0 : d.t;
        const sx = !V.settings.reducedMotion && d.shake > 0 ? Math.sin(d.shake * 55) * 3.5 : 0;
        const sy = !V.settings.reducedMotion && d.shake > 0 ? Math.cos(d.shake * 48) * 2.2 : 0;
        this.drawKitchenBackdrop(c, r);
        this.drawStepHeader(c, r);
        c.save();
        c.translate(sx, sy);
        this.drawWorkbench(c, s.kind, time, d.heat);
        const [rx, ry, rw, rh] = this.stageRect(280, 142, 400, 234);
        this.renderRecipeStep(c, r, s, d.progress, rx, ry, rw, rh);
        this.drawGuidesAndGauges(c, r);
        this.drawUtensil(c, r);
        this.drawEffects(c, r);
        c.restore();
        const progress = s.kind === "pour" ? d.fill : d.progress;
        const statusText = d.phase === "done"
          ? "\u2713 ETAPA CONCLU\xCDDA \xB7 PREPARANDO A PR\xD3XIMA"
          : d.scorch >= 1
            ? "POR\xC7\xC3O QUEIMADA \xB7 VOLTE \xC0 FAIXA VERDE"
            : Math.round(clamp(progress, 0, 1) * 100) + "% \xB7 " + (s.kind === "pour" ? d.pouring ? "despejando" : "medindo" : s.kind === "fry" ? d.flipped ? "dourando o outro lado" : "dourando o primeiro lado" : "preparando");
        const point = d.phase === "work" && !(d.scorch >= 1) && K.doneness(r);
        if (point && (d.flipped || s.kind === "bake") && d.cooked > 0.5) this.drawChoices(c, point.zones, d.cooked, point.limit, 224, 478, 512, 26, "retire no ponto que o cliente pediu \xB7 E");
        else if (s.kind !== "pour" || !K.pourZones(r)) this.drawBottomProgress(c, progress, d.phase === "done", d.phase === "done" || d.scorch >= 1 ? statusText : "");
      },
      stage(c, s, progress, x, y, w, h) {
        const r = this.run;
        if (!r) return false;
        const [rx, ry, rw, rh] = this.stageRect(x, y, w, h);
        return this.renderRecipeStep(c, r, s, progress, rx, ry, rw, rh);
      }
    };

    V.Assets.addLoader("cooking-workshop:load:1", function() {
      return W.load();
    });
    const dish = A.dish.bind(A);
    A.dish = function(id, size = 48) {
      const index = V.CookingData.recipes.findIndex((r) => r.output === id);
      if (index < 0 || window.VoicesSpriteRecuts?.dishes[index]) return dish(id, size);
      return '<span class="cooking-dish-art cooking-prepared-dish-art adv-icon" aria-hidden="true" style="--dish-size:' + Math.max(16, Number(size) || 48) + "px;--dish-x:" + index % 4 + ";--dish-y:" + Math.floor(index / 4) + `;background-image:url('assets/cooking/workshop/finished-plates.webp?v=20261102-workshop1')"></span>`;
    };
    V.AssetLoader.addGroupRule("cooking-workshop:group:1", function(key) {
      return key.startsWith("assets/cooking/workshop/") ? "cooking-workshop" : void 0;
    });
    A.ensure = function(world = false) {
      return V.MapAssets.ensure(world ? ["cooking-world"] : ["cooking", "cooking-workshop", "nature-food"], "Preparando a cozinha");
    };
    const reset = K.reset.bind(K);
    K.reset = function(r) {
      const out = reset(r);
      r.data.platingRevision = D.revision;
      r.data.platingMotion = [];
      r.data.dragServing = null;
      r.data.returnServing = null;
      r.data.effectAt = 0;
      return out;
    };
    const direction = K.direction.bind(K);
    K.direction = function(r, key) {
      if (K.step(r).kind !== "plate") return direction(r, key);
      W.ensure(r);
      if (["a", "arrowleft", "w", "arrowup"].includes(key)) {
        W.select(r, -1);
        return true;
      }
      if (["d", "arrowright", "s", "arrowdown"].includes(key)) {
        W.select(r, 1);
        return true;
      }
      return false;
    };
    const place = K.place.bind(K);
    K.place = function(r, index) {
      return K.step(r).kind === "plate" ? W.place(r, index) : place(r, index);
    };
    const point = K.point.bind(K);
    K.point = function(r) {
      if (K.step(r).kind === "plate") {
        W.ensure(r);
        return W.target(r, r.data.selected) || { x: 626, y: 266 };
      }
      if (K.step(r).kind === "scale") {
        const z = W.fishZones()[Math.max(0, r.data.zones.indexOf(false))];
        return { x: z.x + z.w / 2, y: z.y + z.h / 2 };
      }
      if (K.step(r).kind === "cut") return { x: 480 + (-92 + Math.min(4, Math.floor(r.data.progress * 5)) * 46) * W.visualScale, y: 262 };
      return point(r);
    };
    const stage = A.stage.bind(A);
    A.stage = function(c, s, p, ...rect) {
      return W.run ? W.stage(c, s, p, ...rect) : stage(c, s, p, ...rect);
    };
    const draw = C.draw.bind(C);
    C.draw = function(c, r) {
      W.ensure(r);
      if (K.step(r).kind === "plate") return W.drawServing(c, r);
      const before = W.run;
      W.run = r;
      try {
        return draw(c, r);
      } finally {
        W.run = before;
      }
    };
    const pointer = C.pointer.bind(C);
    C.pointer = function(r, type, p) {
      if (K.step(r).kind === "plate") return W.servingPointer(r, type, p);
      if (K.step(r).kind === "scale") return W.scrapePointer(r, type, p);
      return pointer(r, type, p);
    };
    const update = C.update.bind(C);
    C.update = function(r, dt) {
      const out = update(r, dt);
      W.ensure(r);
      for (const m of r.data.platingMotion) m.age += dt;
      r.data.platingMotion = r.data.platingMotion.filter((m) => m.age < 0.4);
      if (r.data.returnServing) {
        r.data.returnServing.age += dt;
        if (r.data.returnServing.age > 0.24) r.data.returnServing = null;
      }
      return out;
    };
    const controls = C.controls.bind(C);
    C.controls = function(r, h) {
      if (K.step(r).kind !== "plate") return controls(r, h);
      W.ensure(r);
      if (r.data.phase === "done") return controls(r, h);
      const right = V.DuoChallenges.isChild && +new URLSearchParams(location.search).get("player") === 1, part = W.selected(r);
      h.append(
        P.button("cook-select-prev", right ? "\u2190 Escolher" : "A \xB7 Escolher", () => P.action("dir", "a")),
        P.button("cook-place", (right ? "Enter" : "E") + " \xB7 Servir " + D.foods[part.food].label, () => P.action("place"), "primary"),
        P.button("cook-select-next", right ? "Escolher \u2192" : "Escolher \xB7 D", () => P.action("dir", "d"))
      );
      if (r.data.placed.length) h.append(P.button("cook-undo", "Recolher \xFAltima por\xE7\xE3o", () => P.action("plate-undo")));
    };
    const action = C.action.bind(C);
    C.action = function(r, name, arg) {
      if (name === "plate-undo" && K.step(r).kind === "plate" && r.data.phase === "work" && r.data.placed.length) {
        const index = r.data.placed.pop();
        r.data.selected = index;
        r.data.progress = r.data.placed.length / W.plan(r).parts.length;
        r.data.platingMotion = [];
        P.controls();
        P.save();
        return;
      }
      return action(r, name, arg);
    };
    const model = C.model.bind(C);
    C.model = function(r) {
      const m = model(r);
      if (K.step(r).kind !== "plate") return m;
      W.ensure(r);
      const right = V.DuoChallenges.isChild && +new URLSearchParams(location.search).get("player") === 1;
      return {
        ...m,
        progress: (r.training ? r.step : r.data.step) + (r.data.phase === "done" ? 1 : 0),
        support: m.support + " \xB7 " + r.data.placed.length + "/" + W.plan(r).parts.length + " por\xE7\xF5es",
        hint: "Arraste ou toque no contorno dourado do prato para servir. " + (right ? "\u2190/\u2192 escolhe; Enter serve." : "A/D escolhe; E serve.")
      };
    };
    const result = P.result.bind(P);
    P.result = function(r) {
      const out = result(r);
      if (r.game === V.CookingData.id) {
        const box = V.$(".pg-result");
        const media = box?.querySelector(".cooking-result-media") || box;
        if (media) {
          media.querySelector(":scope > .cooking-dish-art, :scope > .nature-art")?.remove();
          const canvas = document.createElement("canvas");
          canvas.width = 400;
          canvas.height = 220;
          canvas.className = "cooking-finished-plate";
          canvas.setAttribute("aria-label", K.recipe(r).name + " montado com os ingredientes preparados");
          media.prepend(canvas);
          W.plate(canvas.getContext("2d"), r, 200, 113, 0.82, true);
        }
      }
      return out;
    };
  })();
});
