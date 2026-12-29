/* Registered module: challenge-scenes */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("challenge-scenes", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  /* Painted scenery for the nine classic challenges. Only drawing lives here: every
     coordinate matches the ones used by input, collision and the tutorial spotlight. */
  (function challengeScenes() {
    "use strict";
    const V = window.V, P = V.Playground, D = V.PlaygroundData, C = P.controllers, clamp = V.clamp, TAU = Math.PI * 2;
    const ink = "#12302c", paper = "#fbf0d6", gold = "#f3c969", teal = "#7fd1b9", coral = "#ee9079", lilac = "#c3a9e0", sky = "#8fc6e4";
    const lanes = [gold, lilac, teal, coral];
    const files = {
      plaza: "city/battle-city.webp", studio: "city/battle-studio.webp", gallery: "city/battle-gallery.webp", courtyard: "city/battle-courtyard.webp", lab: "city/battle-lab.webp",
      blue: "optimized/arcade-expansion/house-blue.webp", red: "optimized/arcade-expansion/house-red.webp", yellow: "optimized/arcade-expansion/house-yellow.webp",
      museum: "optimized/african-museum/museum-facade.webp", heritage: "optimized/maritime/cape-heritage.webp", warehouse: "optimized/maritime/cape-warehouse.webp", pavilion: "optimized/maritime/garden-pavilion.webp",
      stone: "optimized/maritime/quay-stone.webp", limestone: "optimized/maritime/quay-limestone-v2.webp", water: "optimized/maritime/coastal-water.webp", timber: "optimized/maritime/dock-timber-v2.webp",
      protea: "optimized/maritime/protea-bed.webp", fynbos: "optimized/maritime/cape-fynbos.webp", lantern: "optimized/maritime/prop-lantern.webp", cargo: "optimized/maritime/prop-cargo.webp",
      collection: "homestead/home-collection.webp", decor: "homestead/home-decor.webp", design: "homestead/home-design.webp",
      "terra-mar": "african-play/terra-mar.webp", "fogo-montanha": "african-play/fogo-montanha.webp", matacuzana: "african-play/matacuzana.webp", "roda-jo": "african-play/jogos-jo.webp", ampe: "african-play/ampe.webp", "cozinha-saberes": "cooking/cover.webp", "guarda-biodiversidade": "challenges/thumbs/guarda-biodiversidade.webp", fruits: "nature/fruits.webp", stalls: "markets/market-stalls.webp", kitchen: "cooking/world.webp", showcase: "food-museum/gallery-collection.webp", book: "arcade-expansion/delivery-book.png"
    };
    const need = {
      runner: ["plaza", "lab", "courtyard", "gallery", "studio", "cargo"], courier: ["plaza", "limestone", "yellow", "blue", "museum", "pavilion", "heritage", "fynbos", "book"],
      garden: ["plaza", "limestone", "stalls", "kitchen", "heritage", "fynbos", "fruits"], room: ["lab", "timber", "collection", "decor", "design", "book"], rhythm: ["studio"],
      bridges: ["courtyard", "water", "timber", "stone", "blue", "yellow", "fynbos"], memory: ["courtyard", "stone", "yellow", "museum", "pavilion", "cargo", "lantern", "book"], museum: ["gallery", "timber", "showcase"], radio: ["studio", "timber"]
    };
    const images = {}, layers = new Map();
    function image(name) {
      let im = images[name];
      if (!im) {
        im = images[name] = new Image();
        im.decoding = "async";
        im.src = "assets/" + files[name];
      }
      return im.complete && im.naturalWidth ? im : null;
    }
    const S = V.ChallengeScenes = {
      image,
      preload(game) {
        (need[game] || []).forEach(image);
      },
      ready: (game) => (need[game] || []).every(image)
    };
    // Static scenery is painted once per map and reused; only actors are redrawn.
    function layer(key, deps, w, h, paint) {
      const hit = layers.get(key);
      if (hit) return hit;
      const canvas = document.createElement("canvas"), k = 1.5, complete = deps.every(image);
      canvas.width = Math.ceil(w * k);
      canvas.height = Math.ceil(h * k);
      const c = canvas.getContext("2d");
      c.scale(k, k);
      c.imageSmoothingQuality = "high";
      paint(c);
      if (complete) {
        layers.set(key, canvas);
        if (layers.size > 22) layers.delete(layers.keys().next().value);
      }
      return canvas;
    }
    // Backdrop, board and frame become one picture at the exact size of the screen, so a
    // frame costs a single copy however rich the scenery is.
    const sets = new Map(), cameras = new Map();
    function setting(c, key, deps, paint) {
      const m = c.getTransform(), w = c.canvas.width, h = c.canvas.height, id = [key, w, h, m.a, m.e, m.f].map((x) => typeof x === "number" ? Math.round(x * 100) : x).join("|");
      // With two players the camera follows each one: while it travels, paint directly.
      const now = performance.now(), last = cameras.get(key), at = last && last.id !== id ? now : last?.at ?? -1e4;
      cameras.set(key, { id, at });
      if (now - at < 350) {
        c.save();
        paint(c);
        c.restore();
        c.imageSmoothingEnabled = true;
        return;
      }
      let canvas = sets.get(id);
      if (!canvas) {
        const ready = deps.every(image);
        canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const k = canvas.getContext("2d");
        k.setTransform(m);
        k.imageSmoothingQuality = "high";
        paint(k);
        if (ready) {
          sets.set(id, canvas);
          if (sets.size > 4) sets.delete(sets.keys().next().value);
        }
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(canvas, 0, 0);
      c.restore();
      c.imageSmoothingEnabled = true;
    }
    const still = () => V.settings.reducedMotion;
    const clock = (r) => still() ? 0 : r.elapsed;
    function round(c, x, y, w, h, r) {
      c.beginPath();
      c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
    }
    function fill(c, x, y, w, h, r, color) {
      round(c, x, y, w, h, r);
      c.fillStyle = color;
      c.fill();
    }
    function vertical(c, y, h, ...stops) {
      const g = c.createLinearGradient(0, y, 0, y + h);
      stops.forEach((s, i) => g.addColorStop(i / Math.max(1, stops.length - 1), s));
      return g;
    }
    function glow(c, x, y, radius, color, alpha = 1) {
      const g = c.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + "00");
      c.save();
      c.globalAlpha *= alpha;
      c.fillStyle = g;
      c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      c.restore();
    }
    function shadow(c, x, y, w, h = w * 0.28, alpha = 0.32) {
      c.fillStyle = `rgba(10,24,24,${alpha})`;
      c.beginPath();
      c.ellipse(x, y, w / 2, h / 2, 0, 0, TAU);
      c.fill();
    }
    function panel(c, x, y, w, h, r, color, rim = "#d9b873") {
      for (let i = 3; i > 0; i--) fill(c, x - i * 2, y + i * 3, w + i * 4, h + i * 2, r + i * 2, "rgba(5,16,18,.16)");
      fill(c, x, y, w, h, r, rim);
      fill(c, x + 2, y + 2, w - 4, h - 4, r - 2, color);
    }
    function words(c, text, x, y, size = 15, color = ink, limit = 1e3, weight = 700) {
      c.font = `${weight} ${size}px "VOICES Sans",system-ui,sans-serif`;
      const w = c.measureText(text).width;
      if (w > limit) c.font = `${weight} ${Math.max(8, size * limit / w)}px "VOICES Sans",system-ui,sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = color;
      c.fillText(text, x, y);
      return Math.min(w, limit);
    }
    function sign(c, text, x, y, { size = 13, kind = "paper", limit = 190, pad = 11 } = {}) {
      c.font = `700 ${size}px "VOICES Sans",system-ui,sans-serif`;
      const w = Math.min(limit, c.measureText(text).width) + pad * 2, h = size + 12;
      const [bg, fg, rim] = { paper: [paper, ink, "#c9a768"], dark: ["#173a36", paper, "#c9a768"], gold: ["#f6d27d", ink, "#fff3cf"], alert: ["#a2473f", "#fff0dc", "#f0b39c"], good: ["#1f6a57", "#f2fff7", "#8fe0c2"] }[kind];
      fill(c, x - w / 2, y - h / 2 + 3, w, h, h / 2, "rgba(6,20,20,.35)");
      fill(c, x - w / 2, y - h / 2, w, h, h / 2, rim);
      fill(c, x - w / 2 + 1.5, y - h / 2 + 1.5, w - 3, h - 3, h / 2, bg);
      words(c, text, x, y + 0.5, size, fg, limit);
      return w;
    }
    function tile(c, name, x, y, w, h, scale = 0.5, tint = null) {
      const im = image(name);
      if (im) {
        const p = c.createPattern(im, "repeat");
        p.setTransform?.(new DOMMatrix([scale, 0, 0, scale, x, y]));
        c.fillStyle = p;
      } else c.fillStyle = { water: "#0f5f6b", timber: "#a56f35" }[name] || "#c9b48f";
      c.fillRect(x, y, w, h);
      if (tint) {
        c.fillStyle = tint;
        c.fillRect(x, y, w, h);
      }
    }
    // Small copies of the pieces, so a sheet of 1.5 million pixels is not sampled per frame.
    const cuts = new Map();
    function cut(name, im, w, h, sx, sy, sw, sh) {
      const key = [name, Math.round(w), sx, sy].join();
      let canvas = cuts.get(key);
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.ceil(w * 2));
        canvas.height = Math.max(1, Math.ceil(h * 2));
        const k = canvas.getContext("2d");
        k.imageSmoothingQuality = "high";
        k.drawImage(im, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        cuts.set(key, canvas);
        if (cuts.size > 90) cuts.delete(cuts.keys().next().value);
      }
      return canvas;
    }
    // Draw a picture standing on (x, y), keeping its proportions.
    function stand(c, name, x, y, w, frame = null) {
      const im = image(name);
      if (!im) return w * 0.8;
      const [cols, rows, col, row] = frame || [1, 1, 0, 0], sw = im.naturalWidth / cols, sh = im.naturalHeight / rows, h = w * sh / sw;
      c.drawImage(cut(name, im, w, h, col * sw, row * sh, sw, sh), x - w / 2, y - h, w, h);
      return h;
    }
    function icon(c, name, x, y, size, frame) {
      const im = image(name);
      if (!im) return;
      const [cols, rows, col, row] = frame || [1, 1, 0, 0], sw = im.naturalWidth / cols, sh = im.naturalHeight / rows, k = size / Math.max(sw, sh);
      c.drawImage(cut(name, im, sw * k, sh * k, col * sw, row * sh, sw, sh), x - sw * k / 2, y - sh * k / 2, sw * k, sh * k);
    }
    // The visible part of the stage, in scene coordinates, whatever the window shape.
    function view() {
      const a = P.layout(), s = P.sceneBounds();
      return { x: (s.x - a.x) / a.scale, y: (s.y - a.y) / a.scale, w: s.w / a.scale, h: s.h / a.scale };
    }
    function backdrop(c, name, { shade = "rgba(8,24,26,.42)", soft = true, horizon = null } = {}) {
      const v = view(), im = image(name);
      c.imageSmoothingEnabled = true;
      c.fillStyle = "#183c37";
      c.fillRect(v.x, v.y, v.w, v.h);
      if (im) {
        const source = soft ? layer("soft:" + name, [name], 64, 36, (k) => k.drawImage(im, 0, 0, 64, 36)) : im;
        const iw = source.naturalWidth || source.width, ih = source.naturalHeight || source.height;
        const k = Math.max(v.w / iw, v.h / ih) * (horizon === null ? 1 : 1.02);
        let y = v.y + (v.h - ih * k) / 2;
        if (horizon !== null) y = clamp(horizon - ih * k * 0.44, v.y + v.h - ih * k, v.y);
        c.drawImage(source, v.x + (v.w - iw * k) / 2, y, iw * k, ih * k);
      }
      c.fillStyle = shade;
      c.fillRect(v.x, v.y, v.w, v.h);
      const g = c.createRadialGradient(v.x + v.w / 2, v.y + v.h / 2, v.h * 0.35, v.x + v.w / 2, v.y + v.h / 2, v.w * 0.62);
      g.addColorStop(0, "rgba(4,16,18,0)");
      g.addColorStop(1, "rgba(4,16,18,.62)");
      c.fillStyle = g;
      c.fillRect(v.x, v.y, v.w, v.h);
      return v;
    }
    function ring(c, x, y, t, color = gold, w = 30, h = 12) {
      const k = still() ? 0.5 : t * 0.9 % 1;
      c.save();
      c.lineWidth = 3;
      c.strokeStyle = color;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, TAU);
      c.stroke();
      c.globalAlpha = 1 - k;
      c.beginPath();
      c.ellipse(x, y, w * (1 + k * 0.7), h * (1 + k * 0.7), 0, 0, TAU);
      c.stroke();
      c.restore();
    }
    function arrow(c, x, y, t, color = gold) {
      const dy = still() ? 0 : Math.sin(t * 4) * 4;
      c.fillStyle = "rgba(8,24,24,.4)";
      c.beginPath();
      c.moveTo(x - 9, y + dy - 9);
      c.lineTo(x + 9, y + dy - 9);
      c.lineTo(x, y + dy + 5);
      c.fill();
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x - 8, y + dy - 12);
      c.lineTo(x + 8, y + dy - 12);
      c.lineTo(x, y + dy);
      c.fill();
    }
    function steps(c, points) {
      c.fillStyle = "rgba(122,78,32,.75)";
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 13));
        for (let j = 0; j < n; j++) {
          c.beginPath();
          c.arc(a.x + (b.x - a.x) * j / n, a.y + (b.y - a.y) * j / n + 6, 2.6, 0, TAU);
          c.fill();
        }
      }
    }
    function goods(c, kind, x, y, size = 30) {
      if (kind === "book" && image("book")) return icon(c, "book", x, y, size);
      const k = size / 30;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      if (kind === "letter" || kind === "envelope") {
        fill(c, -14, -10, 28, 20, 3, "#8d6a3f");
        fill(c, -13, -9, 26, 18, 2, "#fff6df");
        c.strokeStyle = "#c39a5b";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(-12, -8);
        c.lineTo(0, 2);
        c.lineTo(12, -8);
        c.stroke();
        fill(c, -3, -1, 6, 6, 3, "#b8483d");
      } else if (kind === "photo" || kind === "photograph") {
        fill(c, -13, -13, 26, 26, 2, "#fffaf0");
        fill(c, -10, -10, 20, 16, 1, vertical(c, -10, 16, "#8fd0ea", "#f5d59b"));
        c.fillStyle = "#4b7d57";
        c.beginPath();
        c.moveTo(-10, 6);
        c.lineTo(-3, -3);
        c.lineTo(3, 3);
        c.lineTo(6, 0);
        c.lineTo(10, 6);
        c.fill();
      } else if (kind === "record") {
        c.fillStyle = "#1c2227";
        c.beginPath();
        c.arc(0, 0, 14, 0, TAU);
        c.fill();
        c.strokeStyle = "#3b464d";
        c.lineWidth = 1;
        for (const q of [11, 8.5]) {
          c.beginPath();
          c.arc(0, 0, q, 0, TAU);
          c.stroke();
        }
        c.fillStyle = "#e4a24c";
        c.beginPath();
        c.arc(0, 0, 5, 0, TAU);
        c.fill();
        c.fillStyle = "#fff3d2";
        c.beginPath();
        c.arc(0, 0, 1.4, 0, TAU);
        c.fill();
      } else if (kind === "map") {
        fill(c, -14, -10, 28, 21, 2, "#f1ddb0");
        c.strokeStyle = "#a9824a";
        c.lineWidth = 1.2;
        for (const q of [-5, 5]) {
          c.beginPath();
          c.moveTo(q, -10);
          c.lineTo(q, 11);
          c.stroke();
        }
        c.strokeStyle = "#c2503f";
        c.setLineDash([3, 2]);
        c.beginPath();
        c.moveTo(-11, 6);
        c.lineTo(-2, -3);
        c.lineTo(9, 2);
        c.stroke();
      } else if (kind === "newspaper") {
        fill(c, -12, -13, 24, 27, 2, "#f3eee0");
        c.fillStyle = "#39434a";
        c.fillRect(-9, -10, 18, 4);
        for (let i = 0; i < 4; i++) c.fillRect(i % 2 ? 1 : -9, -3 + Math.floor(i / 2) * 7, 8, 1.6);
        c.fillStyle = "#a9b4b7";
        c.fillRect(-9, 9, 18, 2);
      } else {
        fill(c, -14, -12, 28, 25, 2, "#8a5a2c");
        fill(c, -13, -11, 26, 23, 1, vertical(c, -11, 23, "#d9a463", "#b87d40"));
        c.fillStyle = "#f7ead0";
        c.fillRect(-2.5, -11, 5, 23);
        c.fillRect(-13, -2, 26, 4);
      }
      c.restore();
    }
    S.goods = goods;
    S.sign = sign;
    S.words = words;

    // ---- Corrida das Palavras ------------------------------------------------------
    const districts = ["plaza", "lab", "plaza", "courtyard", "gallery", "studio"];
    const depthPoint = (z, lane) => ({ x: 480 + (lane - 1) * (78 + z * 142), y: 194 + z * z * 260 });
    function gate(c, word, x, y, k, marked, passed) {
      const w = 178 * k, h = 46 * k, top = y - 96 * k;
      c.fillStyle = marked ? "#ffe39a" : "#7b542c";
      for (const side of [-1, 1]) fill(c, x + side * (w / 2 - 5 * k) - 4 * k, top + h * 0.6, 8 * k, y - top - h * 0.6, 3 * k, marked ? "#d99f3d" : "#6d4926");
      if (marked) glow(c, x, top + h / 2, 120 * k, "#ffd978", 0.55);
      fill(c, x - w / 2, top + 4 * k, w, h, 11 * k, "rgba(8,22,22,.45)");
      fill(c, x - w / 2, top, w, h, 11 * k, marked ? "#fff2c4" : "#d2a95f");
      fill(c, x - w / 2 + 3 * k, top + 3 * k, w - 6 * k, h - 6 * k, 9 * k, passed ? "#f6e6bd" : vertical(c, top, h, "#fffaf0", "#f1dfb8"));
      words(c, word, x, top + h / 2 + 1, Math.max(12, 22 * k), ink, w - 18 * k);
    }
    C.runner.draw = function(c, r) {
      V.ChallengeVocabulary?.install(r);
      const d = r.data, t = clock(r), stage = clamp(d.stage || 0, 0, 5), scene = districts[r.training ? 0 : stage];
      const v = view();
      const w = D.words[(r.training ? 0 : d.round) % D.words.length], right = r.training ? 2 : (d.round * 2 + Math.floor(d.round / 3)) % 3, list = w.wrong.slice(0, 2);
      list.splice(right, 0, w.en);
      setting(c, "runner:" + scene, [scene], (k) => {
        backdrop(k, scene, { soft: false, horizon: 184, shade: "rgba(8,22,26,.18)" });
        k.beginPath();
        k.moveTo(372, 187);
        k.lineTo(588, 187);
        k.lineTo(948, 520);
        k.lineTo(12, 520);
        k.fillStyle = vertical(k, 187, 330, "rgba(16,48,50,.5)", "rgba(12,40,42,.86)");
        k.fill();
        for (let i = 0; i < 4; i++) {
          const edge = i === 0 || i === 3;
          k.strokeStyle = edge ? "#f0c974" : "rgba(255,240,205,.42)";
          k.lineWidth = edge ? 4 : 2;
          k.beginPath();
          k.moveTo(372 + i * 72, 187);
          k.lineTo(12 + i * 312, 520);
          k.stroke();
        }
      });
      c.fillStyle = "rgba(255,221,140,.13)";
      c.beginPath();
      c.moveTo(372 + d.lane * 72, 187);
      c.lineTo(444 + d.lane * 72, 187);
      c.lineTo(12 + (d.lane + 1) * 312, 520);
      c.lineTo(12 + d.lane * 312, 520);
      c.fill();
      for (let i = 0; i < 9; i++) {
        const q = ((i + t * 2.1) / 9 % 1) ** 2, y = 187 + q * 330, half = 108 + q * 356;
        c.fillStyle = `rgba(255,238,196,${0.05 + q * 0.13})`;
        c.fillRect(480 - half, y, half * 2, 2 + q * 5);
      }
      const z = clamp(d.z, 0, 1), depth = 0.12 + z * 0.88, k = 0.42 + depth * 0.58;
      if (!(d.wait > 0) || d.z > 0) list.forEach((word, i) => {
        const p = depthPoint(depth, i);
        gate(c, word, p.x, p.y, k, r.training && i === right || d.hintTime > 0 && i === d.hintLane, false);
      });
      if (!r.training && !d.bonus) {
        const q = Math.min(1, depth + 0.27), p = depthPoint(q, (d.round * 2 + d.stage + 1) % 3), spin = still() ? 1 : Math.abs(Math.cos(t * 5)), s = 8 + q * 9;
        shadow(c, p.x, p.y, s * 2);
        glow(c, p.x, p.y - s * 1.8, s * 2.6, "#ffdf86", 0.7);
        c.fillStyle = "#a86d1d";
        c.beginPath();
        c.ellipse(p.x, p.y - s * 1.8, Math.max(2, s * spin), s, 0, 0, TAU);
        c.fill();
        c.fillStyle = "#ffd766";
        c.beginPath();
        c.ellipse(p.x, p.y - s * 1.8, Math.max(1, s * spin * 0.78), s * 0.8, 0, 0, TAU);
        c.fill();
      }
      if (!r.training && d.stage > 0 && d.round % 3 === 1 && !d.barrier) {
        const q = Math.min(1, depth + 0.16), p = depthPoint(q, (d.round + d.stage * 2) % 3), s = 34 + q * 42;
        shadow(c, p.x, p.y, s * 1.1);
        stand(c, "cargo", p.x, p.y + s * 0.12, s);
        words(c, "↑", p.x, p.y - s * 1.12, 15 + q * 9, "#ffd9c9");
      }
      c.strokeStyle = "rgba(255,217,130,.9)";
      c.lineWidth = 3;
      c.setLineDash([14, 9]);
      c.beginPath();
      c.moveTo(96, 455);
      c.lineTo(864, 455);
      c.stroke();
      c.setLineDash([]);
      const jump = d.jump > 0 ? Math.sin((0.72 - d.jump) / 0.72 * Math.PI) * 74 : 0;
      shadow(c, d.x, 482, 58 - jump * 0.3, 15, 0.42);
      if (r.combo >= 5) glow(c, d.x, 440 - jump, 74, "#ffd05e", 0.35 + (still() ? 0 : Math.sin(t * 6) * 0.1));
      P.person(c, d.x, 470 - jump, true, 3, 88);
      if (!r.training) for (let i = 0; i < 3; i++) {
        const x = v.x + v.w - 34 - i * 28, y = v.y + 26;
        c.fillStyle = i < d.shield ? "#ffd977" : "rgba(10,30,30,.55)";
        c.strokeStyle = "#1a3a36";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y - 11);
        c.lineTo(x + 10, y - 7);
        c.quadraticCurveTo(x + 10, y + 7, x, y + 12);
        c.quadraticCurveTo(x - 10, y + 7, x - 10, y - 7);
        c.closePath();
        c.fill();
        c.stroke();
      }
    };

    // ---- Bairro: livraria e jardim ---------------------------------------------------
    const at = (p) => ({ x: 90 + p.x * 60, y: 197 + p.y * 38 });
    const buildings = {
      library: ["yellow", 118], school: ["blue", 112], museum: ["museum", 156], community: ["heritage", 150], garden: ["pavilion", 158],
      seeds: ["stalls", 132, [4, 2, 1, 0]], water: ["kitchen", 118, [4, 2, 2, 1]], botica: ["heritage", 152]
    };
    function town(c, key, sites) {
      const deps = ["plaza", "limestone", "fynbos", ...Object.keys(sites).map((id) => buildings[id][0])];
      setting(c, "town:" + key, deps, (k) => {
        backdrop(k, "plaza");
        k.drawImage(townMap(key, sites), 30, 124, 900, 370);
      });
    }
    function townMap(key, sites) {
      return layer("town:" + key, ["limestone", "fynbos", ...Object.keys(sites).map((id) => buildings[id][0])], 900, 370, (k) => {
        k.translate(-30, -124);
        panel(k, 44, 132, 872, 350, 22, "#6f9a63");
        k.save();
        round(k, 48, 136, 864, 342, 18);
        k.clip();
        k.fillStyle = vertical(k, 136, 342, "#7fab6d", "#5e8c58");
        k.fillRect(48, 136, 864, 342);
        for (let i = 0; i < 90; i++) {
          k.fillStyle = i % 3 ? "rgba(40,86,52,.35)" : "rgba(190,220,140,.35)";
          k.fillRect(50 + i * 97 % 860, 138 + i * 61 % 338, 5, 2);
        }
        round(k, 58, 176, 844, 288, 26);
        k.clip();
        tile(k, "limestone", 58, 176, 844, 288, 0.42, "rgba(255,226,170,.22)");
        k.fillStyle = vertical(k, 176, 288, "rgba(255,238,190,.22)", "rgba(40,30,20,.16)");
        k.fillRect(58, 176, 844, 288);
        k.restore();
        for (const [x, from, to] of [[5, 2, 4], [9, 2, 3]]) {
          const a = at({ x, y: from }), b = at({ x, y: to });
          shadow(k, a.x, b.y + 21, 72, 14, 0.25);
          fill(k, a.x - 30, a.y - 20, 60, b.y - a.y + 40, 12, "#b48a55");
          fill(k, a.x - 26, a.y - 16, 52, b.y - a.y + 32, 9, "#4c6f40");
          for (let y = from; y <= to; y++) stand(k, "fynbos", a.x, at({ x, y }).y + 21, 58);
        }
        for (const [id, site] of Object.entries(sites)) {
          const p = at(site), [name, w, frame] = buildings[id];
          shadow(k, p.x, p.y + 14, w * 0.9, 18, 0.34);
          stand(k, name, p.x, p.y + 17, w, frame);
        }
      });
    }
    function townLabels(c, sites, goal, t) {
      for (const [id, site] of Object.entries(sites)) {
        const p = at(site), h = { library: 106, school: 101, museum: 104, community: 113, garden: 109, seeds: 132, water: 110, botica: 114 }[id];
        sign(c, site.label || site.name, p.x, Math.max(144, p.y + 22 - h), { size: 13, kind: goal === id ? "gold" : "paper" });
        if (goal === id) ring(c, p.x, p.y + 18, t);
      }
    }
    function route(c, d) {
      if (d.route?.length) steps(c, [at(d.player), ...d.route.map(at)]);
    }
    C.courier.draw = function(c, r) {
      const d = r.data, t = clock(r), order = D.deliveries[d.stage % D.deliveries.length], p = at(d.player);
      town(c, "courier", D.places);
      route(c, d);
      townLabels(c, D.places, d.cargo ? order.to : "library", t);
      shadow(c, p.x, p.y + 18, 40, 11);
      P.person(c, p.x, p.y + 11, d.walking, d.player.dir, 66);
      if (d.cargo) goods(c, d.cargo, p.x + 25, p.y - 16 + (still() ? 0 : Math.sin(t * 5) * 1.5), 27);
    };
    const beds = [{ x: 3, y: 2 }, { x: 7, y: 3 }, { x: 9, y: 4 }];
    const fruit = { banana: [0, 0], mango: [1, 0], papaya: [2, 0], pineapple: [3, 0], guava: [0, 1], coconut: [1, 1], "passion fruit": [2, 1], orange: [0, 2], peach: [2, 2], grapes: [3, 2], watermelon: [1, 3], avocado: [2, 3], lemon: [3, 3] };
    S.fruit = fruit;
    S.fruitIcon = (c, name, x, y, size) => fruit[name] && icon(c, "fruits", x, y, size, [4, 4, ...fruit[name]]);
    function plant(c, x, y, k, crop, ripe) {
      c.strokeStyle = "#3f7a45";
      c.lineWidth = 3 * k;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 2 * k, y - 12 * k, x, y - 24 * k);
      c.stroke();
      for (const [dx, dy, a] of [[-8, -10, -0.6], [8, -13, 0.6], [-6, -20, -0.9], [7, -23, 0.9]]) {
        c.fillStyle = dy > -15 ? "#4d9152" : "#74b765";
        c.beginPath();
        c.ellipse(x + dx * k, y + dy * k, 8 * k, 4 * k, a, 0, TAU);
        c.fill();
      }
      if (ripe) S.fruitIcon(c, crop || "mango", x, y - 25 * k, 25 * k);
    }
    C.garden.draw = function(c, r) {
      const d = r.data, t = clock(r), p = at(d.player), sites = V.ChallengeRules?.gardenSites || {}, next = V.ChallengeRules?.gardenNext(r);
      town(c, "garden", sites);
      const list = beds.slice(0, r.training ? 1 : 3);
      list.forEach((bed, i) => {
        const b = d.beds[i], q = at(bed), care = d.care?.[i] || {}, weedy = !r.training && d.cycle >= 2 && b.status === "ready" && !care.clean;
        fill(c, q.x - 48, q.y - 23, 96, 50, 11, "rgba(20,24,16,.3)");
        fill(c, q.x - 47, q.y - 27, 94, 50, 10, "#a9773f");
        fill(c, q.x - 43, q.y - 23, 86, 42, 7, care.watered || b.status === "growing" ? "#4b3222" : "#6c4a30");
        for (let j = 0; j < 4; j++) fill(c, q.x - 39, q.y - 18 + j * 9, 78, 3, 2, "rgba(255,220,170,.1)");
        const grown = b.status === "ready" ? 1 : b.status === "growing" ? 0.35 + 0.65 * Math.min(1, b.growth / 3.5) : 0;
        if (grown) for (let j = 0; j < 3; j++) plant(c, q.x - 27 + j * 27, q.y + 13, grown, b.crop, b.status === "ready");
        else if (b.status === "planted") for (let j = 0; j < 3; j++) fill(c, q.x - 30 + j * 27, q.y - 2, 7, 5, 3, "#f0cf86");
        if (weedy) for (let j = 0; j < 7; j++) {
          c.strokeStyle = "#b9c15a";
          c.lineWidth = 2.5;
          c.beginPath();
          c.moveTo(q.x - 40 + j * 13, q.y + 20);
          c.quadraticCurveTo(q.x - 44 + j * 13, q.y + 4, q.x - 37 + j * 13, q.y - 7);
          c.stroke();
        }
        if (b.status === "growing") {
          fill(c, q.x - 32, q.y + 29, 64, 7, 4, "rgba(14,38,34,.8)");
          fill(c, q.x - 31, q.y + 30, 62 * clamp(b.growth / 3.5, 0, 1), 5, 3, teal);
        }
        const need2 = [1, 3].includes(d.cycle) && !r.training ? 2 : 1;
        const status = { empty: "Bed " + (i + 1), planted: "Water " + (care.watered || 0) + "/" + need2, growing: "Growing…", ready: weedy ? "Clear the weeds" : "Harvest!", harvested: "Done ✓" }[b.status];
        sign(c, status, q.x, q.y + 46, { size: 11.5, kind: b.status === "ready" ? "gold" : b.status === "harvested" ? "good" : "dark", pad: 9 });
        if (next === "bed" + i) arrow(c, q.x, q.y - 36 - grown * 10, t);
      });
      route(c, d);
      townLabels(c, sites, next, t);
      shadow(c, p.x, p.y + 18, 40, 11);
      P.person(c, p.x, p.y + 10, d.walking, d.player.dir, 66);
      if (d.harvest) S.fruitIcon(c, d.basket?.at(-1) || "mango", p.x + 25, p.y - 16, 25);
      else if (d.water) {
        c.fillStyle = "#8fd3f0";
        c.beginPath();
        c.moveTo(p.x + 24, p.y - 30);
        c.quadraticCurveTo(p.x + 34, p.y - 15, p.x + 24, p.y - 10);
        c.quadraticCurveTo(p.x + 14, p.y - 15, p.x + 24, p.y - 30);
        c.fill();
      }
    };

    // ---- Casa em Movimento -----------------------------------------------------------
    const cell = ([x, y]) => ({ x: 345 + x * 76, y: 232 + y * 57 });
    const pieces = {
      sofa: ["collection", [6, 4, 3, 0], 104], table: ["collection", [6, 4, 2, 1], 98], bed: ["collection", [6, 4, 0, 0], 100], plant: ["collection", [6, 4, 4, 3], 76], chair: ["design", [6, 4, 4, 1], 80],
      lamp: ["collection", [6, 4, 3, 2], 76], bookcase: ["collection", [6, 4, 4, 1], 92], basket: ["decor", [6, 4, 0, 3], 66], cat: null, picture: ["decor", [6, 4, 1, 2], 72], clock: ["decor", [6, 4, 2, 2], 60], window: ["decor", [6, 4, 0, 0], 84], book: ["book", [1, 1, 0, 0], 34], rug: ["decor", [6, 4, 1, 1], 96]
    };
    function piece(c, kind, x, y, lift = 0) {
      const [name, frame, w] = pieces[kind === "sofas" ? "sofa" : kind] || pieces.basket;
      if (!["picture", "clock", "window", "rug"].includes(kind)) shadow(c, x, y + 15, w * 0.78, 13, 0.28);
      stand(c, name, x, y + 24 - lift, w, frame);
    }
    C.room.draw = function(c, r) {
      const d = r.data, s = D.roomRounds[d.round % D.roomRounds.length], a = cell(s.at), b = cell(d.pos), t = clock(r), wall = s.relation === "above";
      setting(c, "room:" + d.round % 4, ["lab", "timber", "decor"], (g) => {
        backdrop(g, "lab", { shade: "rgba(14,34,34,.55)" });
        g.drawImage(layer("room:" + d.round % 4, ["timber", "decor"], 540, 340, (k) => {
        k.translate(-256, -142);
        panel(k, 270, 148, 512, 306, 14, "#ead7b6");
        k.save();
        round(k, 274, 152, 504, 298, 10);
        k.clip();
        k.fillStyle = vertical(k, 152, 56, ["#d7e3d0", "#e8d3c1", "#d5dfe6", "#eadcb8"][d.round % 4], ["#bfd0b9", "#d9bda8", "#b9cad6", "#d9c594"][d.round % 4]);
        k.fillRect(274, 152, 504, 58);
        for (let i = 0; i < 26; i++) {
          k.fillStyle = "rgba(255,255,255,.16)";
          k.fillRect(274 + i * 20, 152, 8, 50);
        }
        fill(k, 274, 200, 504, 9, 0, "#fff6e2");
        fill(k, 274, 207, 504, 3, 0, "#a78355");
        tile(k, "timber", 274, 210, 504, 242, 0.55, "rgba(255,214,150,.3)");
        k.fillStyle = vertical(k, 210, 240, "rgba(60,34,14,.3)", "rgba(60,34,14,0)", "rgba(60,34,14,.16)");
        k.fillRect(274, 210, 504, 242);
        for (const x of [330, 720]) {
          k.fillStyle = "rgba(255,244,206,.16)";
          k.beginPath();
          k.moveTo(x - 24, 210);
          k.lineTo(x + 24, 210);
          k.lineTo(x + 74, 450);
          k.lineTo(x - 34, 450);
          k.fill();
        }
        k.restore();
      }), 256, 142, 540, 340);
      });
      for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
        const p = cell([x, y]), target = d.hint && s.goals.some((g) => g[0] === x && g[1] === y);
        if (target) {
          fill(c, p.x - 34, p.y - 23, 68, 48, 9, "rgba(140,224,180,.55)");
          c.strokeStyle = "#f7fff8";
          c.lineWidth = 2;
          round(c, p.x - 34, p.y - 23, 68, 48, 9);
          c.stroke();
        } else if (d.picked) {
          c.strokeStyle = "rgba(255,248,226,.4)";
          c.lineWidth = 1.5;
          round(c, p.x - 34, p.y - 23, 68, 48, 9);
          c.stroke();
        }
      }
      const lift = d.picked ? 8 + (still() ? 0 : Math.sin(t * 5) * 2) : 0;
      const mine = () => {
        if (d.picked) glow(c, b.x, b.y, 62, "#ffe08a", 0.55);
        piece(c, s.item, b.x, b.y, lift + (s.item === "book" && s.relation === "on" && d.pos[0] === s.at[0] && d.pos[1] === s.at[1] ? 40 : 0));
      };
      if (wall) {
        fill(c, a.x - 66, 206, 132, 190, 8, "rgba(246,232,204,.92)");
        c.strokeStyle = "#c39c5f";
        c.lineWidth = 2;
        round(c, a.x - 66, 206, 132, 190, 8);
        c.stroke();
        words(c, "WALL VIEW", a.x, 218, 10, "#7c5d34");
        piece(c, s.ref, a.x, 372);
        mine();
      } else {
        const front = d.pos[1] >= s.at[1];
        if (!front) mine();
        piece(c, s.ref, a.x, s.ref === "window" ? 196 : a.y);
        if (s.other) {
          const o = cell(s.other);
          piece(c, s.ref, o.x, o.y);
        }
        if (front) mine();
      }
      const tag = (text, x, y, kind) => sign(c, text, clamp(x, 320, 734), clamp(y, 176, 441), { size: 12.5, kind });
      const refY = wall ? 404 : s.ref === "window" ? 216 : a.y + 37;
      tag(s.ref.replace(/s$/, ""), a.x, refY, "paper");
      if (s.other) tag(s.ref.replace(/s$/, ""), cell(s.other).x, cell(s.other).y + 37, "paper");
      let ny = b.y + 37;
      if (Math.abs(b.x - a.x) < 80 && Math.abs(ny - refY) < 24) ny = b.y - 74;
      tag(s.name, b.x, ny, "gold");
      sign(c, "entrance ↓", 526, 466, { size: 11, kind: "dark" });
    };

    // ---- Palco do Ritmo --------------------------------------------------------------
    C.rhythm.draw = function(c, r) {
      const d = r.data, t = clock(r), beat = still() ? 0 : 1 - d.time % 0.5 / 0.5, heat = Math.min(1, r.combo / 12);
      setting(c, "rhythm", ["studio"], (k) => {
        const v = backdrop(k, "studio", { soft: false, shade: "rgba(16,14,30,.5)" });
        [120, 330, 630, 840].forEach((x, i) => {
          const g = k.createLinearGradient(x, v.y, x, v.y + v.h);
          g.addColorStop(0, lanes[i] + "5a");
          g.addColorStop(1, lanes[i] + "00");
          k.fillStyle = g;
          k.beginPath();
          k.moveTo(x - 12, v.y);
          k.lineTo(x + 12, v.y);
          k.lineTo(x + (i % 2 ? 60 : 122), v.y + v.h);
          k.lineTo(x - (i % 2 ? 122 : 60), v.y + v.h);
          k.fill();
        });
        panel(k, 272, 166, 416, 316, 18, "#0e1828");
        for (let i = 0; i < 4; i++) {
          fill(k, 285 + i * 100, 176, 90, 296, 12, i % 2 ? "#18212f" : "#1d2735");
          fill(k, 291 + i * 100, 430, 78, 38, 10, "#22384c");
          words(k, ["D", "F", "J", "K"][i], 330 + i * 100, 449.5, 21, lanes[i]);
        }
      });
      for (let i = 0; i < 4; i++) {
        const x = 330 + i * 100, on = d.flash[i] > 0;
        if (!on) continue;
        fill(c, x - 45, 176, 90, 296, 12, lanes[i] + "3d");
        glow(c, x, 416, 84, lanes[i], 0.8);
        fill(c, x - 39, 430, 78, 38, 10, lanes[i]);
        words(c, ["D", "F", "J", "K"][i], x, 449.5, 21, ink);
      }
      c.strokeStyle = "#ffe5a3";
      c.lineWidth = 3 + beat * 2;
      c.beginPath();
      c.moveTo(284, 416);
      c.lineTo(676, 416);
      c.stroke();
      const speed = [116, 135, 155][P.difficulty(r)];
      for (const n of d.notes) {
        if (n.done) continue;
        const y = 416 - (n.at - d.time) * speed;
        if (y < 184 || y > 436) continue;
        const x = 330 + n.lane * 100, near = clamp(1 - Math.abs(y - 416) / 60, 0, 1);
        if (near) glow(c, x, y, 54, lanes[n.lane], near * 0.8);
        fill(c, x - 36, y - 12, 72, 25, 12, "rgba(4,10,20,.5)");
        fill(c, x - 36, y - 14, 72, 25, 12, "#fff8e4");
        fill(c, x - 34, y - 12, 68, 21, 10, vertical(c, y - 12, 21, lanes[n.lane], lanes[n.lane] + "cc"));
        words(c, ["D", "F", "J", "K"][n.lane], x, y - 1, 13, ink);
      }
      for (let side = 0; side < 2; side++) {
        const x = 138 + side * 684, bob = still() ? 0 : Math.abs(Math.sin(d.time * Math.PI)) * 5;
        shadow(c, x, 424, 92, 22, 0.45);
        glow(c, x, 392, 92, lanes[side * 2 + 1], 0.25 + heat * 0.35);
        V.Assets.sprite(c, side ? "percussionist" : "musician", x, 412 - bob, 0, still() ? 0 : Math.floor(t * (r.combo ? 6 : 2)) % 4, 124);
        for (let j = 0; j < 9; j++) {
          const h = 5 + (8 + heat * 30) * (still() ? 0.6 : Math.abs(Math.sin(t * 3.4 + j * 0.8 + side)));
          fill(c, x - 58 + j * 13.4, 462 - h, 9, h, 3, lanes[(j + side) % 4]);
        }
      }
      if (d.judgeTime > 0) sign(c, d.judgement, 480, 200 - (0.65 - d.judgeTime) * 14, { size: 17, kind: d.judgement.startsWith("PERF") ? "gold" : d.judgement.startsWith("NO") ? "good" : "alert" });
    };

    // ---- Pontes do Bairro ------------------------------------------------------------
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]], spot = (i) => ({ x: 430 + i % 5 * 68, y: 207 + Math.floor(i / 5) * 47 });
    const ports = (q) => q.base.map((n) => (n + q.rot) % 4);
    function linked(d) {
      if (!ports(d.cells[10]).includes(3)) return { seen: [], done: false };
      const q = [10], seen = new Set(q);
      let done = false;
      for (const i of q) {
        if (i === 14 && ports(d.cells[i]).includes(1)) done = true;
        for (const p of ports(d.cells[i])) {
          const x = i % 5 + dirs[p][0], y = Math.floor(i / 5) + dirs[p][1], n = y * 5 + x;
          if (x < 0 || x > 4 || y < 0 || y > 4 || seen.has(n) || !ports(d.cells[n]).includes((p + 2) % 4)) continue;
          seen.add(n);
          q.push(n);
        }
      }
      return { seen: [...seen], done };
    }
    C.bridges.draw = function(c, r) {
      const d = r.data, t = clock(r), link = linked(d);
      setting(c, "bridges", ["courtyard", "water", "stone", "yellow", "blue", "fynbos"], (g) => {
        backdrop(g, "courtyard", { shade: "rgba(8,24,34,.4)" });
        g.drawImage(layer("bridges", ["water", "stone", "yellow", "blue", "fynbos"], 640, 350, (k) => {
        k.translate(-246, -146);
        panel(k, 256, 154, 618, 318, 18, "#2a5a5c");
        k.save();
        round(k, 260, 158, 610, 310, 14);
        k.clip();
        tile(k, "water", 260, 158, 610, 310, 0.62, "rgba(90,200,200,.16)");
        for (const x of [260, 766]) {
          tile(k, "stone", x, 158, 106, 310, 0.42, "rgba(255,226,170,.16)");
          k.fillStyle = "#e9cf96";
          k.fillRect(x === 260 ? 362 : 766, 158, 5, 310);
          k.fillStyle = "rgba(4,20,24,.4)";
          k.fillRect(x === 260 ? 367 : 756, 158, 9, 310);
        }
        stand(k, "yellow", 312, 262, 86);
        stand(k, "blue", 818, 262, 86);
        stand(k, "fynbos", 312, 466, 78);
        stand(k, "fynbos", 818, 466, 78);
        k.restore();
      }), 246, 146, 640, 350);
      });
      if (!still()) for (let i = 0; i < 12; i++) {
        const x = 385 + i * 157 % 360, y = 176 + i * 83 % 280;
        c.fillStyle = `rgba(210,255,248,${0.12 + 0.12 * Math.sin(t * 1.6 + i * 2)})`;
        fill(c, x + Math.sin(t * 0.6 + i) * 8, y, 26, 2.5, 1, c.fillStyle);
      }
      const plank = (x, y, w, h, lit, across) => c.drawImage(layer("plank" + w + h + lit + across, ["timber"], w + 4, h + 8, (k) => {
        fill(k, 2, 5, w, h, 4, "rgba(3,18,22,.45)");
        round(k, 0, 0, w, h, 4);
        k.clip();
        tile(k, "timber", 0, 0, w, h, 0.4, lit ? "rgba(255,216,120,.5)" : "rgba(20,40,40,.28)");
        k.fillStyle = "rgba(60,32,10,.45)";
        if (across) for (let i = 5; i < w; i += 7) k.fillRect(i, 0, 1.5, h);
        else for (let i = 5; i < h; i += 7) k.fillRect(0, i, w, 1.5);
      }), x - w / 2, y - h / 2, w + 4, h + 8);
      const drawPorts = (list, p, lit) => {
        for (const n of list) {
          const [dx, dy] = dirs[n];
          plank(p.x + dx * 18, p.y + dy * 13, dx ? 38 : 20, dy ? 27 : 18, lit, !!dx);
        }
      };
      plank(388, 301, 28, 18, link.seen.includes(10), true);
      plank(744, 301, 28, 18, link.done, true);
      d.cells.forEach((q, i) => {
        const p = spot(i), lit = link.seen.includes(i), cursor = i === d.cursor[1] * 5 + d.cursor[0], hint = i === d.hint;
        fill(c, p.x - 31, p.y - 21, 62, 42, 10, lit ? "rgba(255,222,140,.2)" : "rgba(8,40,48,.36)");
        drawPorts(ports(q), p, lit);
        fill(c, p.x - 11, p.y - 10, 22, 20, 6, lit ? "#ffdf94" : "#8d6637");
        fill(c, p.x - 7, p.y - 6, 14, 12, 4, lit ? "#fff4cf" : "#b98b53");
        if (cursor || hint) {
          c.strokeStyle = hint ? "#ffd34f" : "#ffffff";
          c.lineWidth = hint ? 4 : 2.5;
          round(c, p.x - 33, p.y - 23, 66, 46, 11);
          c.stroke();
        }
      });
      let pos = { x: 330, y: 301 };
      if (d.crossing) {
        const path = [pos, ...d.crossing.path.map(spot), { x: 806, y: 301 }], i = Math.min(path.length - 2, Math.floor(d.crossing.t)), f = clamp(d.crossing.t - i, 0, 1);
        pos = { x: path[i].x + (path[i + 1].x - path[i].x) * f, y: path[i].y + (path[i + 1].y - path[i].y) * f };
      }
      shadow(c, pos.x, pos.y + 14, 34, 9);
      P.person(c, pos.x, pos.y + 8, !!d.crossing, 2, 58);
      sign(c, "start", 312, 344, { size: 12 });
      sign(c, "finish", 818, 344, { size: 12, kind: link.done ? "gold" : "paper" });
      if (link.done && !d.crossing) arrow(c, 818, 286, t);
    };

    // ---- Mensageiro de Memórias ------------------------------------------------------
    const plot = (p) => ({ x: 154 + p.x * 60, y: 150 + p.y * 43 });
    const places = { library: [{ x: 10, y: 1 }, "Library", "yellow", 92], museum: [{ x: 10, y: 5 }, "Museum", "museum", 122], square: [{ x: 1, y: 1 }, "Town Square", "pavilion", 118] };
    C.memory.draw = function(c, r) {
      const d = r.data, t = clock(r), task = d.tasks[Math.min(d.done, d.tasks.length - 1)], radius = d.radius || 1.75, alert = d.alert || 0;
      setting(c, "memory:" + d.blocked.join(), ["courtyard", "stone", "yellow", "museum", "pavilion"], (g) => {
        backdrop(g, "courtyard", { shade: "rgba(6,14,34,.5)" });
        g.drawImage(layer("memory:" + d.blocked.join(), ["stone", "yellow", "museum", "pavilion", "cargo"], 750, 370, (k) => {
        k.translate(-104, -104);
        panel(k, 112, 112, 730, 352, 18, "#20344a");
        k.save();
        round(k, 116, 116, 722, 344, 14);
        k.clip();
        tile(k, "stone", 116, 116, 722, 344, 0.44, "rgba(24,38,78,.56)");
        k.restore();
        for (const [p, , name, w] of Object.values(places)) {
          const q = plot(p);
          shadow(k, q.x, q.y + 20, w, 18, 0.45);
          glow(k, q.x, q.y + 8, 82, "#ffc46b", 0.4);
          stand(k, name, q.x, q.y + 24, w);
        }
        for (const wall of d.blocked) {
          const [x, y] = wall.split(",").map(Number), q = plot({ x, y });
          shadow(k, q.x, q.y + 18, 60, 15, 0.45);
          fill(k, q.x - 28, q.y - 27, 56, 47, 12, "#1f4a35");
          fill(k, q.x - 28, q.y - 31, 56, 40, 12, vertical(k, q.y - 31, 40, "#6d9d5b", "#3a6d47"));
          for (let i = 0; i < 9; i++) fill(k, q.x - 23 + i * 17 % 44, q.y - 26 + i * 11 % 28, 7, 4, 2, i % 2 ? "rgba(196,226,140,.5)" : "rgba(18,52,38,.45)");
        }
      }), 104, 104, 750, 370);
      });
      for (const g of d.guards) {
        const p = plot(g), a = c.createRadialGradient(0, 0, 8, 0, 0, 60 * radius);
        a.addColorStop(0, alert > 0 ? "rgba(255,120,80,.55)" : "rgba(255,214,120,.5)");
        a.addColorStop(1, alert > 0 ? "rgba(255,100,70,.14)" : "rgba(255,200,110,.1)");
        c.save();
        c.translate(p.x, p.y);
        c.scale(1, 43 / 60);
        c.fillStyle = a;
        c.beginPath();
        c.arc(0, 0, 60 * radius, 0, TAU);
        c.fill();
        c.strokeStyle = alert > 0 ? "#ff9a7c" : "rgba(255,220,150,.75)";
        c.lineWidth = 2.5;
        c.setLineDash([9, 7]);
        c.lineDashOffset = -t * 14;
        c.stroke();
        c.restore();
      }
      if (d.route.length) {
        c.fillStyle = "#ffe08a";
        for (const [x, y] of d.route) {
          const q = plot({ x, y });
          c.beginPath();
          c.arc(q.x, q.y + 4, 3.4, 0, TAU);
          c.fill();
        }
      }
      for (const [id, [p, name, , w]] of Object.entries(places)) {
        const q = plot(p), goal = d.carried && task.to === id;
        if (goal) ring(c, q.x, q.y + 20, t, gold, 34, 13);
        sign(c, name, q.x, q.y + 34, { size: 12, kind: goal ? "gold" : "dark" });
      }
      if (!d.carried) {
        const q = plot({ x: task.at[0], y: task.at[1] }), dy = still() ? 0 : Math.sin(t * 3) * 3;
        glow(c, q.x, q.y - 6, 52, "#ffe08a", 0.7);
        shadow(c, q.x, q.y + 14, 30, 9);
        goods(c, task.item, q.x, q.y - 6 + dy, 34);
        sign(c, task.item, q.x, q.y - 38 + dy, { size: 12, kind: "gold" });
      }
      for (const g of d.guards) {
        const p = plot(g);
        shadow(c, p.x, p.y + 15, 32, 10, 0.45);
        V.Assets.sprite(c, "archivist", p.x, p.y + 8, 0, still() ? 0 : Math.floor(t * 5) % 4, 56);
        stand(c, "lantern", p.x + 20, p.y + 12, 22);
        if (alert > 0.05) words(c, "!", p.x, p.y - 52, 24, "#ffb29c");
      }
      const p = plot(d.player), from = d.from ? plot(d.from) : p, f = d.lerp ?? 1, x = from.x + (p.x - from.x) * f, y = from.y + (p.y - from.y) * f;
      shadow(c, x, y + 15, 34, 10, 0.45);
      if (d.invuln > 0) glow(c, x, y - 12, 48, "#9fe6ff", 0.6);
      P.person(c, x, y + 8, f < 1, 0, 60);
      if (d.carried) goods(c, task.item, x + 22, y - 18, 24);
      if (!r.training) {
        fill(c, 330, 492, 300, 16, 8, "rgba(6,18,24,.8)");
        fill(c, 333, 495, 294, 10, 5, "#2b4a52");
        if (alert > 0.02) fill(c, 333, 495, Math.max(10, 294 * alert), 10, 5, alert > 0.6 ? "#f0644f" : "#f2b25f");
        words(c, d.invuln > 0 ? "protected" : alert > 0 ? "spotted — hide!" : "unseen", 480, 520, 12, paper);
      }
    };

    // ---- Museu Vivo ------------------------------------------------------------------
    C.museum.draw = function(c, r) {
      const d = r.data, size = d.w === 8 ? 54 : 63, ox = 480 - (d.w - 1) * size / 2, oy = 312 - (d.h - 1) * size / 2, t = clock(r);
      const x0 = ox - size / 2, y0 = oy - size / 2, w = d.w * size, h = d.h * size, wall = (x, y) => d.walls.includes(x + "," + y);
      setting(c, "museum:" + d.w + ":" + d.walls.join(";"), ["gallery", "timber"], (g) => {
        backdrop(g, "gallery", { shade: "rgba(24,12,12,.48)" });
        g.drawImage(layer("museum:" + d.w + ":" + d.walls.join(";"), ["timber"], w + 24, h + 24, (k) => {
        k.translate(12 - x0, 12 - y0);
        panel(k, x0 - 3, y0 - 3, w + 6, h + 6, 14, "#3b2320");
        for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
          const px = x0 + x * size, py = y0 + y * size;
          if (wall(x, y)) continue;
          k.save();
          k.beginPath();
          k.rect(px, py, size, size);
          k.clip();
          tile(k, "timber", px, py, size, size, 0.36, (x + y) % 2 ? "rgba(255,214,150,.42)" : "rgba(255,226,176,.58)");
          k.strokeStyle = "rgba(90,52,20,.3)";
          k.strokeRect(px + 0.5, py + 0.5, size - 1, size - 1);
          k.restore();
        }
        for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
          if (!wall(x, y)) continue;
          const px = x0 + x * size, py = y0 + y * size, open = y < d.h - 1 && !wall(x, y + 1);
          k.fillStyle = vertical(k, py, size, "#8d3f3a", "#6f2f2e");
          k.fillRect(px, py, size, size);
          k.fillStyle = "rgba(255,216,150,.09)";
          k.fillRect(px + size / 2 - 1, py, 2, size);
          if (open) {
            k.fillStyle = "#e3bd76";
            k.fillRect(px, py + size - 12, size, 3);
            k.fillStyle = "#4b1f20";
            k.fillRect(px, py + size - 9, size, 9);
          }
        }
      }), x0 - 12, y0 - 12, w + 24, h + 24);
      });
      for (const [x, y] of d.goals) {
        const px = ox + x * size, py = oy + y * size, q = size * 0.37;
        glow(c, px, py, size * 0.7, "#ffe08a", 0.4 + (still() ? 0 : Math.sin(t * 2.4) * 0.12));
        c.save();
        c.translate(px, py);
        c.rotate(Math.PI / 4);
        fill(c, -q, -q, q * 2, q * 2, 6, "rgba(28,106,92,.75)");
        c.strokeStyle = "#ffe5a5";
        c.lineWidth = 3;
        round(c, -q + 3, -q + 3, q * 2 - 6, q * 2 - 6, 4);
        c.stroke();
        c.restore();
      }
      d.boxes.forEach(([x, y], i) => {
        const px = ox + x * size, py = oy + y * size, on = d.goals.some((g) => g[0] === x && g[1] === y);
        if (on) glow(c, px, py, size * 0.95, "#8ff0c8", 0.6);
        shadow(c, px, py + size * 0.36, size * 0.9, size * 0.24, 0.4);
        fill(c, px - size * 0.4, py - size * 0.42, size * 0.8, size * 0.82, 7, on ? "#2f8f73" : "#7a4b25");
        fill(c, px - size * 0.35, py - size * 0.37, size * 0.7, size * 0.62, 5, "#f7ecd0");
        icon(c, "showcase", px, py - size * 0.06, size * 0.62, [4, 2, i % 4, 0]);
        fill(c, px - size * 0.35, py + size * 0.27, size * 0.7, size * 0.07, 2, on ? "#a8f0d2" : "#d6a75e");
      });
      const px = ox + d.player[0] * size, py = oy + d.player[1] * size;
      shadow(c, px, py + 16, 32, 10, 0.4);
      P.person(c, px, py + 10, !!d.walkQueue?.length, 0, size);
    };

    // ---- Rádio Comunitária -----------------------------------------------------------
    C.radio.draw = function(c, r) {
      const d = r.data, goal = d.waves[d.segment] || d.waves.at(-1), t = clock(r), signal = clamp((d.stable || 0) / 0.65, 0, 1);
      setting(c, "radio", ["studio", "timber"], (g) => {
        backdrop(g, "studio", { shade: "rgba(20,12,24,.5)" });
        g.drawImage(layer("radio", ["timber"], 700, 360, (k) => {
        k.translate(-130, -148);
        panel(k, 146, 156, 668, 324, 20, "#5a3416");
        k.save();
        round(k, 150, 160, 660, 316, 16);
        k.clip();
        tile(k, "timber", 150, 160, 660, 316, 0.6, "rgba(70,30,6,.38)");
        k.restore();
        fill(k, 176, 172, 608, 48, 12, "#0e2028");
        for (let i = 0; i < 3; i++) {
          const y = 267 + i * 78;
          fill(k, 176, y - 32, 608, 66, 13, "#d8b16a");
          fill(k, 178, y - 30, 604, 62, 12, vertical(k, y - 30, 62, "#263f46", "#182c33"));
        }
      }), 130, 148, 700, 360);
      });
      // Oscilloscope: the wave straightens as the three channels approach their marks.
      const distance = goal.reduce((n, v, i) => n + Math.abs(v - d.frequency[i]), 0);
      c.strokeStyle = distance ? "#f2a65f" : teal;
      c.lineWidth = 2.5;
      c.beginPath();
      for (let x = 0; x <= 300; x += 4) {
        const noise = distance ? Math.sin(x * 0.31 + t * 17) * distance * 1.6 : 0, y = 196 + Math.sin(x * 0.07 + t * 5) * 11 + noise;
        x ? c.lineTo(192 + x, clamp(y, 177, 215)) : c.moveTo(192, clamp(y, 177, 215));
      }
      c.stroke();
      fill(c, 512, 188, 256, 16, 8, "#294048");
      if (signal > 0) fill(c, 512, 188, Math.max(16, 256 * signal), 16, 8, signal === 1 ? teal : gold);
      words(c, signal === 1 ? "ON AIR" : "signal " + Math.round(signal * 100) + "%", 640, 196.5, 11, signal > 0.5 ? ink : paper);
      ["voice", "music", "archive"].forEach((name, i) => {
        const y = 267 + i * 78, on = d.selected === i, ok = d.frequency[i] === goal[i];
        if (on) {
          c.strokeStyle = gold;
          c.lineWidth = 3;
          round(c, 177, y - 31, 606, 64, 12);
          c.stroke();
        }
        words(c, name, 250, y - 7, 16, on ? "#ffe8b4" : paper);
        words(c, "channel " + (i + 1), 250, y + 12, 11, "#a9c3c0", 200, 500);
        fill(c, 352, y - 3, 304, 7, 4, "#0b181d");
        for (let j = 0; j < 5; j++) {
          const x = 360 + j * 72, here = d.frequency[i] === j, target = goal[i] === j;
          if (target) glow(c, x, y, 40, "#ffdc85", 0.6);
          fill(c, x - 22, y - 17, 44, 34, 9, target ? "#f3c969" : "#3a5760");
          fill(c, x - 20, y - 15, 40, 30, 8, here ? target ? "#8ef0cd" : "#e9f3ee" : "#20363d");
          words(c, String(j), x, y + 0.5, 15, here ? ink : target ? "#ffe3a0" : "#b9cfcb");
        }
        glow(c, 746, y, 26, ok ? "#7ff0c4" : "#ff8a66", 0.8);
        fill(c, 738, y - 8, 16, 16, 8, ok ? "#a7ffdf" : "#c5543f");
      });
    };
    // ---- Oficinas do bairro: the same painted pieces on their two boards ---------------
    const A = V.LearningArcade;
    function whenReady(names, canvas, paint) {
      for (const name of names) if (!image(name)) images[name].addEventListener("load", () => canvas.isConnected && paint(), { once: true });
    }
    A.paintFurniture = function() {
      const r = this.ensure().run, canvas = V.$("#arcade-room"), level = r?.game === "furniture" && this.furnitureLevel(r);
      if (!canvas || !level) return;
      const c = canvas.getContext("2d");
      whenReady(["timber", "collection", "decor", "design"], canvas, () => this.paintFurniture());
      c.imageSmoothingEnabled = true;
      tile(c, "timber", 0, 0, 560, 560, 0.75, "rgba(255,220,160,.34)");
      c.strokeStyle = "rgba(90,52,20,.35)";
      c.lineWidth = 2;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        round(c, x * 140 + 5, y * 140 + 5, 130, 130, 14);
        c.stroke();
      }
      const put = (word, x, y, kind) => {
        const px = x * 140 + 70, py = y * 140 + 82;
        c.save();
        c.translate(px, py);
        c.scale(1.12, 1.12);
        piece(c, word, 0, 0);
        c.restore();
        sign(c, word, px, y * 140 + 122, { size: 15, kind });
      };
      for (const o of level.reference) put(o.word, o.x, o.y, "paper");
      if (r.opened) {
        const [x, y] = r.position;
        c.strokeStyle = gold;
        c.lineWidth = 6;
        round(c, x * 140 + 6, y * 140 + 6, 128, 128, 14);
        c.stroke();
        put(level.item, x, y, "gold");
      } else {
        shadow(c, 490, 538, 100, 20);
        goods(c, "parcel", 490, 488, 92);
        words(c, "?", 490, 490, 38, "#5b3413");
      }
    };
    const stops = { library: ["yellow", 96], school: ["blue", 94], museum: ["museum", 128], market: ["stalls", 112, [4, 2, 0, 0]], depot: ["warehouse", 124] };
    A.paintCourier = function() {
      const canvas = V.$("#arcade-courier"), r = this.ensure().run;
      if (!canvas || r?.game !== "courier") return;
      const c = canvas.getContext("2d"), task = r.tasks[r.delivered.length];
      c.imageSmoothingEnabled = true;
      const map = layer("oficina-correio", ["limestone", "fynbos", ...Object.values(stops).map((x) => x[0])], 704, 448, (k) => {
        k.fillStyle = vertical(k, 0, 448, "#86b273", "#6b9a60");
        k.fillRect(0, 0, 704, 448);
        for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) if (y === 1 || y === 5 || [1, 5, 9].includes(x)) tile(k, "limestone", x * 64, y * 64, 64, 64, 0.34, "rgba(255,226,170,.25)");
        for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) if (this.blocked(x, y)) stand(k, "fynbos", x * 64 + 32, y * 64 + 60, 74);
        for (const [id, p] of Object.entries(this.stops)) {
          const x = p[0] * 64 + 32, y = p[1] * 64 + 46, [name, w, frame] = stops[id];
          shadow(k, x, y - 2, w * 0.9, 16);
          stand(k, name, x, y, w, frame);
        }
      });
      c.drawImage(map, 0, 0, 704, 448);
      const goal = r.cargo ? task?.to : "depot";
      for (const [id, p] of Object.entries(this.stops)) sign(c, id, p[0] * 64 + 32, p[1] * 64 + 62, { size: 13, kind: id === goal && !r.cargo ? "gold" : "paper" });
      const [x, y] = r.player;
      shadow(c, x * 64 + 32, y * 64 + 56, 42, 12);
      V.Animations.draw(c, V.state.character, "walk", x * 64 + 32, y * 64 + 58, 74, V.Engine.time, this.courierDir === 1);
      if (r.cargo) goods(c, typeof r.cargo === "string" ? r.cargo : "parcel", x * 64 + 58, y * 64 + 22, 26);
    };
    S.backdrop = function(c, id, shade = "rgba(10,28,26,.62)") {
      setting(c, "sides:" + id, [id], (k) => backdrop(k, id, { shade }));
      return true;
    };
    const guard = C["guarda-biodiversidade"], guardDraw = guard?.draw;
    if (guardDraw) guard.draw = function(c, r) {
      S.backdrop(c, "guarda-biodiversidade");
      c.imageSmoothingEnabled = false;
      return guardDraw.call(this, c, r);
    };
    // The traditional games already have their own painting: it now fills the sides as well.
    for (const id of ["terra-mar", "fogo-montanha", "matacuzana", "roda-jo", "ampe"]) {
      const draw = C[id].draw;
      need[id] = [id];
      C[id].draw = function(c, r) {
        setting(c, "sides:" + id, [id], (k) => backdrop(k, id, { shade: "rgba(8,24,26,.5)" }));
        c.imageSmoothingEnabled = false;
        return draw.call(this, c, r);
      };
    }
    // A taller frame for the track, so the painted district shows above the horizon.
    const layout = P.layout.bind(P);
    P.layout = function() {
      if (this.active?.game === "cozinha-saberes") {
        const s = this.sceneBounds(), scale = Math.max(0.01, Math.min((s.w - 8) / 760, (s.h - 6) / 492));
        return { scale, x: s.x + (s.w - 960 * scale) / 2, y: s.y + (s.h - 492 * scale) / 2 - 38 * scale };
      }
      if (this.active?.game !== "runner") return layout();
      const s = this.sceneBounds(), scale = Math.max(0.01, Math.min(s.w / 900, s.h / 446));
      return { scale, x: s.x + (s.w - 960 * scale) / 2, y: s.y + s.h - 514 * scale };
    };
    const attach = P.attach.bind(P);
    P.attach = function(r) {
      S.preload(r.game);
      return attach(r);
    };
  })();
});
