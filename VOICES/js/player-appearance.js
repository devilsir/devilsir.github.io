/* Registered module: player-appearance */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("player-appearance", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, artData = () => V.SalonArtData, X = V.SalonCultureData, esc = V.escape, copy = (x) => JSON.parse(JSON.stringify(x));
    const outfits = [["casual", "Camiseta"], ["jacket", "Jaqueta"], ["overalls", "Jardineira"], ["dress", "Vestido"]], hairs = [["none", "Raspado"], ["afro", "Afro"], ["short", "Curto cacheado"], ["braids", "Tran\xE7as"], ["locs", "Locs"], ["bun", "Coque"]], accessories = [["band", "Faixa de cabelo"], ["glasses", "\xD3culos redondos"], ["scarf", "Len\xE7o"]], palette = [["#31313f", "Grafite"], ["#f2e6ce", "Creme"], ["#b94c68", "Rosa"], ["#406d69", "Verde"], ["#448eb0", "Azul"], ["#9a6abb", "Lil\xE1s"], ["#d6a541", "Dourado"], ["#bd704b", "Terracota"]], skins = { nia: "#a66d48", leo: "#bf8855", taina: "#935b3d", sol: "#8c553e" };
    outfits.push(...X.outfits.map((o) => [o.id, o.name]));
    hairs.push(...X.hairs.map((o) => [o.id, o.name]));
    accessories.push(...X.accessories.map((o) => [o.id, o.name]));
    hairs.find((h) => h[0] === "braids")[1] = "Box braids";
    const headwear = [["none", "Sem turbante ou gorro"], ...X.headwear.map((o) => [o.id, o.name])], paints = [["none", "Sem pintura"], ...X.paints.map((o) => [o.id, o.name])];
    // Draw wearables on the same pixel grid and landmarks as the animated body.
    function shade(color, light, base = "#252233") {
      const a = [1, 3, 5].map(i => parseInt(color.slice(i, i+2), 16));
      const b = [1, 3, 5].map(i => parseInt(base.slice(i, i+2), 16));
      return "rgb(" + a.map((v, i) => Math.round(v*(1-light)+b[i]*light)).join(",") + ")";
    }
    function pixelLine(c, points, color) {
      c.fillStyle = color;
      for (let i = 1; i < points.length; i++) {
        let [x,y] = points[i-1].map(Math.round);
        const [X,Y] = points[i].map(Math.round), dx = Math.abs(X-x), dy = -Math.abs(Y-y);
        let e = dx+dy;
        while (true) {
          c.fillRect(x,y,1,1);
          if (x===X && y===Y) break;
          const n = 2*e;
          if (n>=dy) { e+=dy; x+=x<X?1:-1; }
          if (n<=dx) { e+=dx; y+=y<Y?1:-1; }
        }
      }
    }
    function pixelCloth(c, points, color, highlight) {
      c.fillStyle = color;
      for (let y=Math.floor(Math.min(...points.map(p=>p[1]))); y<=Math.ceil(Math.max(...points.map(p=>p[1]))); y++) {
        const xs=[];
        for (let i=0; i<points.length; i++) {
          const [x1,y1] = points[i], [x2,y2] = points[(i+1)%points.length];
          if ((y1>y+.5)!==(y2>y+.5)) xs.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));
        }
        xs.sort((a,b)=>a-b);
        for (let i=0; i+1<xs.length; i+=2) {
          const x=Math.ceil(xs[i]-.5);
          c.fillRect(x,y,Math.max(0,Math.floor(xs[i+1]-.5)-x+1),1);
        }
      }
      pixelLine(c,[...points,points[0]],shade(color,.64));
      if (highlight) pixelLine(c,highlight,shade(color,.26,"#fff3d1"));
    }
    const A = V.Appearance = {
      images: new Map(),
      requests: new Map(),
      poses: new Map(),
      tints: new Map(),
      sheets: new Map(),
      faces: new Map(),
      pieces: new Map(),
      scope: 0,
      npcScope: 0,
      editor: null,
      outfits,
      hairs,
      accessories,
      palette,
      headwear,
      paints,
      originalSprite: V.Assets.sprite.bind(V.Assets),
      originalAnimation: V.Animations.draw.bind(V.Animations),
      defaults(id = V.state?.character || "nia") {
        const colors = { nia: ["#9b73c5", "#474258"], leo: ["#dfae45", "#3c576a"], taina: ["#3e9bb2", "#3c4c60"], sol: ["#c65e7e", "#40465b"] }[id] || ["#9b73c5", "#474258"];
        return { version: 2, enabled: false, headwear: "none", facepaint: "none", outfit: "casual", hair: { nia: "afro", leo: "short", taina: "locs", sol: "short" }[id] || "afro", colors: { top: colors[0], bottom: colors[1], hair: "#3b2932", band: "#c76789", glasses: "#343142", scarf: "#d4ac55", headwear: "#80609e", paint: "#f2e6ce", paintAccent: "#e2b52f", pano: "#c99b53", earrings: "#d6a541", necklace: "#bd704b", bracelets: "#d6a541" }, accessories: { band: id === "sol", glasses: id === "leo", scarf: false, pano: false, earrings: false, necklace: false, bracelets: false } };
      },
      normalise(value, id = V.state?.character) {
        const d = this.defaults(id);
        if (!value || typeof value !== "object" || Array.isArray(value)) return d;
        const hex = (v, f) => typeof v === "string" && /^#[a-f0-9]{6}$/i.test(v) ? v.toLowerCase() : f;
        d.enabled = value.enabled === true && !V.NewPlayableCharacters.includes(id);
        d.outfit = outfits.some((x) => x[0] === value.outfit) ? value.outfit : d.outfit;
        d.hair = hairs.some((x) => x[0] === value.hair) ? value.hair : d.hair;
        d.headwear = headwear.some((x) => x[0] === value.headwear) ? value.headwear : "none";
        d.facepaint = paints.some((x) => x[0] === value.facepaint) ? value.facepaint : "none";
        for (const k of Object.keys(d.colors)) d.colors[k] = hex(value.colors?.[k], d.colors[k]);
        for (const [k] of accessories) d.accessories[k] = value.accessories?.[k] === true;
        return d;
      },
      look() {
        return this.normalise(V.state?.appearance, V.state?.character);
      },
      load(waitForAssets = false) {
        const list = artData()?.files || [{ id: "salon-facade", file: "assets/salon/salon-facade.png" }];
        return Promise.all(list.map((file) => {
          if (this.images.has(file.id)) return true;
          let img = this.requests.get(file.id);
          if (!img) {
            img = V.Assets.image();
            this.requests.set(file.id, img);
            img.onload = () => this.images.set(file.id, img);
            img.src = file.file + "?v=" + (file.cacheVersion || "20261029-fit1");
          }
          const deferred = V.AssetLoader.byImage.get(img)?.state === "deferred";
          return !waitForAssets && deferred ? false : V.AssetLoader.request(img);
        }));
      },
      remember(map, key, value, limit = 96) {
        if (map.has(key)) map.delete(key);
        map.set(key, value);
        if (map.size > limit) map.delete(map.keys().next().value);
        return value;
      },
      tint(id, color) {
        const key = id + color;
        if (this.tints.has(key)) return this.tints.get(key);
        const img = this.images.get(id);
        if (!img) return null;
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const c = canvas.getContext("2d");
        c.drawImage(img, 0, 0);
        if (/^(hair|headwear|accessory)-/.test(id)) {
          const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
          const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
          for (let i = 0; i < pixels.data.length; i += 4) {
            if (!pixels.data[i + 3]) continue;
            const light = pixels.data[i + 1], gleam = Math.max(0, light - 72) * 0.22;
            for (let j = 0; j < 3; j++) pixels.data[i + j] = channels[j] * light / 255 + gleam;
          }
          c.putImageData(pixels, 0, 0);
        } else {
          c.globalCompositeOperation = "multiply";
          c.fillStyle = color;
          c.fillRect(0, 0, canvas.width, canvas.height);
          c.globalCompositeOperation = "destination-in";
          c.drawImage(img, 0, 0);
        }
        return this.remember(this.tints, key, canvas);
      },
      sheet(look, id) {
        const D = artData();
        if (!D) return null;
        const key = [id, look.outfit, look.colors.top, look.colors.bottom].join(":");
        if (this.sheets.has(key)) return this.sheets.get(key);
        const base = this.images.get("avatar-" + look.outfit + "-base");
        if (!base || !["skin", "top", "bottom"].every((part) => this.images.has("avatar-" + look.outfit + "-" + part))) return null;
        const canvas = document.createElement("canvas");
        canvas.width = 256;
        canvas.height = 384;
        const c = canvas.getContext("2d");
        c.drawImage(base, 0, 0);
        for (const [k, color] of [["skin", skins[id] || skins.nia], ["top", look.colors.top], ["bottom", look.colors.bottom]]) {
          const layer = this.tint("avatar-" + look.outfit + "-" + k, color);
          if (layer) c.drawImage(layer, 0, 0);
        }
        const clean = document.createElement("canvas");
        clean.width = 256;
        clean.height = 384;
        const cc = clean.getContext("2d");
        cc.imageSmoothingEnabled = false;
        D.rigs[look.outfit].cells.forEach(([sx, sy, w, h, dy], i) => {
          const x = i % 4 * 64, y = Math.floor(i / 4) * 64;
          cc.drawImage(canvas, x + sx, y + sy, w, h, x + sx, y + sy + dy, w, h);
        });
        return this.remember(this.sheets, key, clean, 48);
      },
      overlay(c, id, color, dir, x, y, width, height = null) {
        const D = artData();
        if (!D) return;
        const meta = D.hair[id] || D.accessories[id] || D.headwear?.[id] || D.paints?.[id], img = this.tint(id, color);
        if (!meta || !img) return;
        const b = meta.rects[dir];
        if (!b) return;
        height ??= width * b[3] / b[2];
        c.drawImage(img, ...b, Math.round(x - width / 2), Math.round(y), Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
      },
      piece(c, key, color, dir, head) {
        const D = artData();
        if (!D) return;
        const meta = D.hair[key] || D.headwear[key], b = meta?.rects[dir];
        if (!b) return;
        const hw = head[2] - head[0], hh = head[3] - head[1], cx = (head[0] + head[2]) / 2 - 32, top = head[1] - 60;
        const fits = {
          "hair-afro": [[1.43, 0.45], [1.30, 0.27], [1.30, 0.27], [1.29, 0.97]],
          "hair-short": [[1.27, 0.42], [1.2, 0.22], [1.2, 0.22], [1.18, 0.96]],
          "hair-braids": [[1.43, 0.25], [1.32, 0.16], [1.32, 0.16], [1.22, 0.94]],
          "hair-locs": [[1.45, 0.26], [1.34, 0.16], [1.34, 0.16], [1.24, 0.94]],
          "hair-bun": [[1.20, 0.55], [1.17, 0.50], [1.17, 0.50], [1.06, 0.97]],
          "hair-nago": [[1.16, 0.49], [1.17, 0.32], [1.17, 0.32], [1.07, 0.97]],
          "hair-twists": [[1.4, 0.3], [1.31, 0.22], [1.31, 0.22], [1.19, 0.94]],
          "headwear-front-knot": [[1.25, 0.46], [1.22, 0.27], [1.22, 0.27], [1.14, 0.96]],
          "headwear-side-fold": [[1.24, 0.38], [1.22, 0.24], [1.22, 0.24], [1.14, 0.97]],
          "headwear-high-fold": [[1.17, 0.54], [1.17, 0.45], [1.17, 0.45], [1.08, 0.97]],
          "headwear-tied-back": [[1.22, 0.36], [1.19, 0.25], [1.19, 0.25], [1.14, 0.97]],
          "headwear-embroidered-cap": [[1.13, 0.62], [1.12, 0.47], [1.12, 0.47], [1.08, 0.97]]
        };
        const fit = fits[key]?.[dir];
        if (!fit) return;
        const width = hw * fit[0], height = width * b[3] / b[2];
        let y = top + hh * (key.startsWith("headwear-") ? 0.23 : 0.26) - height * fit[1];
        if (dir === 3) y = top + hh * (key === "hair-braids" || key === "hair-locs" || key === "hair-twists" ? 1.35 : 1.02) - height;
        if (dir !== 0) y = Math.min(y, top - (key.startsWith("headwear-") ? 3 : 2));
        this.overlay(c, key, color, dir, cx + (dir === 1 ? hw * 0.035 : dir === 2 ? -hw * 0.035 : 0), y, width, height);
      },
      headLayer(c, key, color, dir, head, outfit, row, frame, front = true) {
        if (!this.images.has(key)) return;
        if (!front) return this.piece(c, key, color, dir, head);
        const mask = this.images.get("face-protect-" + outfit);
        if (dir !== 3 && !mask) return;
        const cache = [key, color, dir, outfit, row, frame].join(":");
        let canvas = this.pieces.get(cache);
        if (!canvas) {
          canvas = document.createElement("canvas");
          canvas.width = 96;
          canvas.height = 128;
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          ctx.save();
          ctx.translate(48, 92);
          this.piece(ctx, key, color, dir, head);
          ctx.restore();
          if (dir !== 3) {
            ctx.globalCompositeOperation = "destination-out";
            ctx.drawImage(mask, frame * 64, row * 64, 64, 64, 16, 32, 64, 64);
          }
          this.remember(this.pieces, cache, canvas, 256);
        }
        c.drawImage(canvas, -48, -92);
      },
      face(c, look, row, frame, dir, head, eyes) {
        if (dir === 3 || look.facepaint === "none") return;
        const primary = "paint-" + look.facepaint + "-primary", accent = "paint-" + look.facepaint + "-accent";
        const mask = this.images.get("face-mask-" + look.outfit);
        if (!mask || !this.images.has(primary) || !this.images.has(accent)) return;
        const key = [look.outfit, look.facepaint, look.colors.paint, look.colors.paintAccent, row, frame, dir].join(":");
        let canvas = this.faces.get(key);
        if (!canvas) {
          canvas = document.createElement("canvas");
          canvas.width = 64;
          canvas.height = 64;
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          const hw = head[2] - head[0], hh = head[3] - head[1], front = dir === 0;
          const cx = front ? (head[0] + head[2]) / 2 : (eyes[0]?.[0] ?? head[0] + hw * (dir === 1 ? 0.25 : 0.75)) + (dir === 1 ? 1.2 : -1.2);
          this.overlay(ctx, primary, look.colors.paint, dir, cx, head[1] + hh * 0.17, hw * (front ? 0.78 : 0.44), hh * 0.69);
          this.overlay(ctx, accent, look.colors.paintAccent, dir, cx, head[1] + hh * 0.17, hw * (front ? 0.78 : 0.44), hh * 0.69);
          ctx.globalCompositeOperation = "destination-in";
          ctx.drawImage(mask, frame * 64, row * 64, 64, 64, 0, 0, 64, 64);
          this.remember(this.faces, key, canvas, 128);
        }
        c.drawImage(canvas, -32, -60);
      },
      glasses(c, color, dir, head, eyes) {
        if (dir === 3 || !eyes[0]) return;
        const ink=shade(color,.63), rim=shade(color,.24,"#ece2cc");
        const anchors=eyes.filter(Boolean).map(([x,y])=>[Math.round(x-32),Math.round(y-60)]);
        function ring([x,y], l, r) {
          const p=[[x-l,y-1],[x-l+1,y-2],[x+r-1,y-2],[x+r,y-1],[x+r,y+1],[x+r-1,y+2],[x-l+1,y+2],[x-l,y+1]];
          pixelLine(c,[...p,p[0]],ink); pixelLine(c,[p[1],p[2]],rim);
        }
        const [near,far]=anchors;
        if (dir===0 && far) {
          ring(near,2,2); ring(far,2,2);
          if (far[0]-near[0]>4) pixelLine(c,[[near[0]+2,near[1]-1],[far[0]-2,far[1]-1]],ink);
        } else if (dir!==0) {
          ring(near,dir===1?2:1,dir===1?1:2);
          const earX=head[0]-32+(head[2]-head[0])*(dir===1?.74:.26);
          pixelLine(c,[[near[0]+(dir===1?1:-1),near[1]-1],[earX,near[1]-1],[earX,near[1]]],ink);
        }
      },
      band(c, look, dir, cx, top, hw, hh) {
        const bare=look.hair==="none", afro=look.hair==="afro", profile=dir===1||dir===2;
        const w=Math.round(hw*(bare?.81:afro?(profile?1.02:1.13):(profile?.87:.94))/2);
        const y=Math.round(top+hh*(bare?.22:afro?.02:.11)), x=Math.round(cx), color=look.colors.band;
        const p=[[x-w,y+2],[x-w+2,y+1],[x+(dir===2?-2:2),y],[x+w-2,y+1],[x+w,y+2]];
        pixelLine(c,p.map(([x,y])=>[x,y+1]),shade(color,.62));
        pixelLine(c,p,color);
        pixelLine(c,[[x-w+3,y+1],[x,y]],shade(color,.25,"#f5dbc2"));
      },
      earrings(c, color, dir, head) {
        if (dir===3) return;
        const w=head[2]-head[0], h=head[3]-head[1], profile=dir===1||dir===2;
        const y=Math.round(head[1]-60+h*(profile?.82:.85));
        for (const p of profile?[dir===1?.75:.25]:[.045,.955]) {
          const x=Math.round(head[0]-32+w*p), o=profile?(dir===1?1:-1):p<.5?-1:1;
          pixelLine(c,[[x,y],[x+o,y+1],[x+o,y+2],[x,y+3]],shade(color,.56));
          c.fillStyle=shade(color,.25,"#ffedb5"); c.fillRect(x,y+1,1,2);
        }
      },
      collar(c, look, dir, neckX, neck, hw, hh) {
        const profile=dir===1||dir===2, back=dir===3;
        const x=Math.round(neckX), y=Math.round(neck)-1, w=Math.max(3,Math.round(hw*(profile?.22:.28)));
        const shoulder=dir===2?-1:1, a=look.accessories, color=look.colors;
        if (a.pano) {
          const side=back?-1:shoulder, start=x-side*(w+1), end=x+side*(w+1);
          const len=Math.max(6,Math.min(9,Math.round(hh*.47)));
          pixelCloth(c,[[start,y+2],[start+side*3,y+1],[x+side,y+4],[end+side,y+len],[end,y+len+2],[x-side,y+len-1],[start,y+5]],
            color.pano,[[start+side,y+3],[x,y+5],[end,y+len]]);
          pixelLine(c,[[x,y+7],[end-side,y+len+1]],shade(color.pano,.34));
        }
        if (a.scarf) {
          pixelCloth(c,[[x-w,y],[x-w+2,y+1],[x,y+2],[x+w-1,y+1],[x+w,y],[x+w,y+3],[x,y+4],[x-w,y+3]],
            color.scarf,[[x-w+1,y+2],[x,y+3],[x+w-1,y+2]]);
          if (!back) {
            const knot=x+shoulder*(profile?-1:2);
            pixelCloth(c,[[knot-1,y+3],[knot+1,y+3],[knot+2,y+5],[knot+1,y+6],[knot-1,y+5]],
              color.scarf,[[knot,y+4],[knot+1,y+4]]);
          }
        }
        if (a.necklace&&!back) {
          const y0=y+(a.scarf?5:1), drop=y0+(profile?3:4), px=x-(profile?shoulder*2:0);
          pixelLine(c,[[x-w+1,y0],[px-1,drop],[px+1,drop],[x+w-1,y0]],shade(color.necklace,.35));
          c.fillStyle=shade(color.necklace,.25,"#f6d291"); c.fillRect(px,drop,1,2);
        }
      },
      pose(id, look, row, frame, dir) {
        const rig = artData()?.rigs[look.outfit], sheet = rig && this.sheet(look, id);
        if (!sheet) return null;
        // Every view scales the same raster, with the origin at the feet.
        const cache = JSON.stringify([this.images.size, id, look, row, frame, dir]);
        if (this.poses.has(cache)) return this.poses.get(cache);
        const canvas = document.createElement("canvas");
        canvas.width = 96;
        canvas.height = 96;
        const c = canvas.getContext("2d");
        c.imageSmoothingEnabled = false;
        c.translate(48, 86);
        const index = row * 4 + frame, head = rig.heads[index], eyes = rig.eyes[index];
        const hw = head[2] - head[0], hh = head[3] - head[1], cx = (head[0] + head[2]) / 2 - 32, top = head[1] - 60, neck = head[3] - 60;
        const profile = dir === 1 || dir === 2, neckX = cx + (dir === 1 ? 0.065 : dir === 2 ? -0.065 : 0) * hw;
        const pieceKey = look.headwear !== "none" ? "headwear-" + look.headwear : look.hair !== "none" ? "hair-" + look.hair : null;
        const pieceColor = look.headwear !== "none" ? look.colors.headwear : look.colors.hair;
        if (pieceKey) this.headLayer(c, pieceKey, pieceColor, dir, head, look.outfit, row, frame, false);
        c.drawImage(sheet, frame * 64, row * 64, 64, 64, -32, -60, 64, 64);
        this.collar(c, look, dir, neckX, neck, hw, hh);
        this.face(c, look, row, frame, dir, head, eyes);
        if (look.accessories.earrings) this.earrings(c, look.colors.earrings, dir, head);
        if (pieceKey) this.headLayer(c, pieceKey, pieceColor, dir, head, look.outfit, row, frame);
        if (look.accessories.band && look.headwear === "none") this.band(c, look, dir, cx, top, hw, hh);
        if (look.accessories.glasses) this.glasses(c, look.colors.glasses, dir, head, eyes);
        if (look.accessories.bracelets) for (const [x, y] of rig.wrists[index]) this.overlay(c, "accessory-bracelets", look.colors.bracelets, dir, x - 32, y - 61, 4, 2.8);
        return this.remember(this.poses, cache, { canvas, neck, headWidth: hw }, 192);
      },
      draw(c, id, look, x, y, size = 64, row = 0, frame = 0, opts = {}) {
        look = this.normalise(look, id);
        row = V.clamp(Math.floor(row), 0, 5);
        frame = (Math.floor(frame) % 4 + 4) % 4;
        const dir = V.clamp(Math.floor(opts.direction ?? (row < 4 ? row : 0)), 0, 3);
        const pose = look.enabled && this.pose(id, look, row, frame, dir);
        if (!pose) {
          if (opts.action) return this.originalAnimation(c, id, opts.action, x, y, size, opts.time, opts.flip, opts.fit, opts.loop);
          if (opts.stock === "sprite" || look.enabled) this.originalSprite(c, id, x, y, row, frame, size);
          else return this.originalAnimation(c, id, "idle", x, y, size, opts.time || 0, opts.flip || false, true);
          return;
        }
        c.save();
        c.imageSmoothingEnabled = false;
        c.translate(Math.round(x), Math.round(y));
        c.scale(size / 64, size / 64);
        if (opts.action === "sleep") c.rotate(-Math.PI / 2);
        if (opts.action === "dance" && !V.settings.reducedMotion) {
          c.translate(0, Math.sin((opts.time || 0) * 7) * 1.4);
          c.rotate(Math.sin((opts.time || 0) * 5) * 0.045);
        }
        if (opts.crop) {
          c.beginPath();
          c.rect(-48, -86, 96, 86 - opts.crop);
          c.clip();
        }
        c.drawImage(pose.canvas, -48, -86);
        c.restore();
        return true;
      },
      drawPreview(c, id, look, dir, frame, closeup = false) {
        const width = c.canvas.width, height = c.canvas.height;
        const validLook = this.normalise(look, id), pose = validLook.enabled && this.pose(id, validLook, dir, 0, dir);
        const ground = height - 38;
        if (!pose) return this.draw(c, id, look, width / 2, closeup ? height + 56 : ground, closeup ? 286 : 224, dir, frame, { stock: "sprite" });
        if (pose.top === undefined) {
          const pixels = pose.canvas.getContext("2d").getImageData(0, 0, pose.canvas.width, pose.canvas.height).data;
          const first = pixels.findIndex((alpha, index) => index % 4 === 3 && alpha > 0);
          pose.top = first < 0 ? -60 : Math.floor(first / (pose.canvas.width * 4)) - 86;
        }
        if (!closeup) {
          const scale = Math.min(3.5, (ground - 12) / (2 - pose.top));
          return this.draw(c, id, look, width / 2, ground, scale * 64, dir, frame, { stock: "sprite" });
        }
        const scale = Math.min(8, (width - 24) / (pose.headWidth * 1.55), (height - 34) / (pose.neck + 13 - pose.top));
        return this.draw(c, id, look, width / 2, 17 - pose.top * scale, scale * 64, dir, frame, { stock: "sprite" });
      },
      animation(c, id, action, x, y, size, time, flip, fit, loop) {
        const look = this.look();
        if (this.npcScope || !look.enabled || id !== V.state?.character) return this.originalAnimation(c, id, action, x, y, size, time, flip, fit, loop);
        let dir = this.scope && V.Player.data ? V.Player.data.dir : flip ? 1 : 0, row = 0, frame = 0;
        const moving = ["walk", "walkBack", "dance", "spin"].includes(action), gesture = !["idle", "ready", "walk", "walkBack", "dance", "spin", "sit", "sleep", "think"].includes(action);
        if (action === "walkBack") dir = 3;
        if (action === "spin") dir = V.settings.reducedMotion ? 0 : [0, 2, 3, 1][Math.floor(time * 7) % 4];
        if (moving) {
          row = dir;
          frame = V.settings.reducedMotion ? 0 : Math.floor(time * 8) % 4;
        } else if (action === "heal") {
          row = 5;
          dir = 0;
          frame = V.settings.reducedMotion ? 0 : Math.floor(time * 6) % 4;
        } else if (gesture) {
          row = 4;
          frame = V.settings.reducedMotion ? 0 : Math.floor(time * 6) % 4;
          dir = 0;
        } else row = dir;
        return this.draw(c, id, look, x, y, size, row, frame, { direction: dir, action, time, flip, fit, loop, crop: action === "swim" ? 23 : action === "sit" ? 15 : 0 });
      },
      describe(look = this.look()) {
        return look.enabled ? [outfits.find((x) => x[0] === look.outfit)?.[1], (look.headwear === "none" ? hairs : headwear).find((x) => x[0] === (look.headwear === "none" ? look.hair : look.headwear))?.[1], ...accessories.filter(([key]) => look.accessories[key]).map((x) => x[1]), look.facepaint === "none" ? null : "Pintura: " + paints.find((x) => x[0] === look.facepaint)?.[1]].filter(Boolean).join(" \xB7 ") : "Visual original do personagem";
      },
      open(tab = "hair", options = {}) {
        if (!V.state || V.Game.mode !== "explore") return;
        if (window.VoicesApp && !window.VoicesApp.featureReady("salon")) return window.VoicesApp.withFeature("salon", () => {
          this.load();
          return this.open(tab, options);
        });
        if (!V.World.current?.salon) return V.Salon?.overview();
        if (V.NewPlayableCharacters.includes(V.state.character)) return this.emblem(() => V.Salon.overview());
        const initial = this.look(), draft = this.normalise(options.draft || initial);
        V.UI.modal("Provador do Sal\xE3o \xCDris", "ROUPAS \xB7 CABELOS \xB7 ACESS\xD3RIOS \xB7 PINTURAS", `<div class="salon-editor"><aside class="salon-mirror"><small>SUA PR\xC9VIA</small><div class="salon-preview-frame"><canvas id="salon-avatar-preview" width="320" height="300" aria-label="Pr\xE9via do seu personagem"></canvas></div><strong>${esc(V.state.name)}</strong><p id="salon-look-description"></p><div class="salon-turn"><button id="salon-turn-left" class="secondary" aria-label="Girar pr\xE9via para a esquerda">\u21B6</button><span id="salon-preview-direction">Frente</span><button id="salon-turn-right" class="secondary" aria-label="Girar pr\xE9via para a direita">\u21B7</button></div><label class="toggle"><input type="checkbox" id="salon-preview-walk">Ver caminhando</label><label class="toggle salon-zoom"><input type="checkbox" id="salon-preview-closeup" ${tab === "paint" ? "checked" : ""}>Ver rosto de perto</label><p class="salon-preview-note">Experimente \xE0 vontade. Seu visual muda ao aplicar.</p><button id="salon-reset-original" class="secondary">Usar visual original</button></aside><div class="salon-options"><nav class="salon-tabs" aria-label="Personaliza\xE7\xE3o">${[["hair", "Cabelos"], ["outfit", "Roupas"], ["accessories", "Acess\xF3rios"], ["paint", "Pinturas"]].map(([key, label]) => `<button data-salon-tab="${key}" aria-pressed="${tab === key}">${label}</button>`).join("")}</nav><div id="salon-options-body"></div></div></div>`, `<p id="salon-look-status" role="status">Trocas gratuitas \xB7 visual salvo neste perfil</p><button id="salon-look-cancel" class="secondary">Cancelar</button><button id="salon-look-apply" class="primary">Aplicar visual</button>`, true);
        V.$(".modal").classList.add("salon-modal", "salon-editor-modal");
        const loading = artData().files.some((file) => !this.images.has(file.id));
        const session = { draft, initial, tab: ["hair", "outfit", "accessories", "paint"].includes(tab) ? tab : "hair", direction: 0, walk: false, closeup: tab === "paint", filter: "", start: performance.now(), raf: 0, loading };
        this.editor = session;
        V.UI.onClose = () => {
          cancelAnimationFrame(session.raf);
          if (this.editor === session) this.editor = null;
        };
        const order = [0, 1, 3, 2];
        const turn = (d) => {
          const index = order.indexOf(session.direction);
          session.direction = order[(index + d + order.length) % order.length];
          this.sync();
        };
        V.$("#salon-turn-left").onclick = () => turn(1);
        V.$("#salon-turn-right").onclick = () => turn(-1);
        V.$("#salon-preview-walk").onchange = (e) => session.walk = e.target.checked;
        V.$("#salon-preview-closeup").onchange = (e) => session.closeup = e.target.checked;
        V.$("#salon-reset-original").onclick = () => {
          session.draft = this.defaults(V.state.character);
          this.controls();
          this.sync();
        };
        V.$$("[data-salon-tab]").forEach((b) => b.onclick = () => {
          session.tab = b.dataset.salonTab;
          session.filter = "";
          if (session.tab === "paint") {
            session.closeup = true;
            V.$("#salon-preview-closeup").checked = true;
          }
          this.controls();
        });
        V.$("#salon-look-cancel").onclick = () => V.UI.close();
        V.$("#salon-look-apply").onclick = () => {
          V.state.appearance = this.normalise(session.draft);
          V.Save.save();
          V.UI.close();
          if (V.Player.data) {
            V.Player.data.celebrateTime = 1.2;
            V.Engine.burst(V.Player.data.x, V.Player.data.y - 28, V.state.appearance.colors.top, 12);
          }
          V.Audio.sfx("collect");
          V.UI.toast("Visual aplicado! Voc\xEA pode voltar ao sal\xE3o quando quiser.");
        };
        this.controls();
        this.sync();
        if (loading) this.load(true).then(() => {
          if (this.editor !== session) return;
          session.loading = false;
          this.thumbs();
          this.sync();
        });
        const tick = () => {
          if (this.editor !== session) return;
          this.preview();
          session.raf = requestAnimationFrame(tick);
        };
        tick();
      },
      change(fn) {
        const e = this.editor;
        if (!e) return;
        e.draft.enabled = true;
        fn(e.draft);
        this.controls();
        this.sync();
      },
      colorControl(key, title) {
        const value = this.editor.draft.colors[key];
        return `<fieldset class="salon-color-group"><legend>${title}</legend><div class="salon-palette">${palette.map(([hex, name]) => `<button data-salon-color-key="${key}" data-salon-color="${hex}" aria-label="${title}: ${name}" aria-pressed="${value === hex}" style="--swatch:${hex}">${value === hex ? "\u2713" : ""}</button>`).join("")}<label class="salon-custom-color" title="Escolher outra cor"><input type="color" data-salon-custom="${key}" value="${value}" aria-label="Outra cor para ${title.toLowerCase()}"><span>+</span></label></div></fieldset>`;
      },
      choices(kind, list) {
        const e = this.editor;
        return `<div class="salon-choice-grid">${list.map(([id, name]) => `<button data-salon-choice="${id}" data-salon-kind="${kind}" aria-pressed="${e.draft[kind] === id}"><canvas width="80" height="90" data-salon-thumb="${id}" data-salon-thumb-kind="${kind}"></canvas><span>${esc(name)}</span></button>`).join("")}</div>`;
      },
      context(kind, id) {
        const catalog = this.catalog(kind, id), g = V.Culture.gallery.find((g2) => g2.id === catalog);
        if (!g) return "";
        return `<details class="salon-piece-context"><summary>No caderno \xB7 ${esc(g.title)}</summary><p>${esc(g.description)}</p><button class="secondary" data-salon-inspect="${esc(g.id)}">Abrir ficha no caderno</button></details>`;
      },
      catalog(kind, id) {
        return { outfit: () => X.outfits.find((o) => o.id === id)?.catalog || { overalls: "clothes-overalls" }[id], hair: () => X.hairs.find((h) => h.id === id)?.catalog || { braids: "hair-box-braids", locs: "hair-locs", afro: "hair-afro" }[id], headwear: () => X.headwear.find((h) => h.id === id)?.catalog, facepaint: () => X.paints.find((p) => p.id === id)?.catalog, accessory: () => id === "pano" ? "cloth-pano-da-costa" : id === "band" ? "wrap-band" : null }[kind]?.();
      },
      inspect(id) {
        const e = this.editor;
        if (!e) return;
        const draft = copy(e.draft), tab = e.tab;
        V.Culture.detail(id, () => this.open(tab, { draft }));
      },
      controls() {
        const e = this.editor;
        if (!e) return;
        V.$$("[data-salon-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.salonTab === e.tab)));
        let html = "";
        if (e.tab === "outfit" || e.tab === "hair") {
          const kind = e.tab === "outfit" ? "outfit" : "hair", list = kind === "outfit" ? outfits : hairs;
          html = `<h3>${kind === "outfit" ? "Escolha a roupa" : "Escolha o penteado"}</h3>${this.context(kind, e.draft[kind])}` + (kind === "outfit" ? `<label class="salon-search">Encontrar roupa<input type="search" id="salon-outfit-search" autocomplete="off" placeholder="Vestido, t\xFAnica, cardig\xE3\u2026" value="${esc(e.filter)}"></label>` : "") + this.choices(kind, list) + (kind === "outfit" ? this.colorControl("top", "Cor principal") + this.colorControl("bottom", "Segunda cor / parte inferior") : this.colorControl("hair", "Cor do cabelo"));
          if (kind === "hair" && e.draft.headwear !== "none") html += '<p class="salon-options-intro">Escolha um penteado para v\xEA-lo sem o turbante. O turbante continua dispon\xEDvel em Acess\xF3rios.</p>';
        } else if (e.tab === "paint") {
          html = '<h3>Pinturas faciais</h3><p class="salon-options-intro">Combine os quatro desenhos do caderno com seu visual. Use a pr\xE9via de perto para observar os detalhes.</p>' + this.context("facepaint", e.draft.facepaint) + this.choices("facepaint", paints) + this.colorControl("paint", "Cor da pintura") + this.colorControl("paintAccent", "Cor dos detalhes");
        } else {
          html = '<h3>Turbantes e gorros</h3><p class="salon-options-intro">Escolha uma amarra\xE7\xE3o ou use seu cabelo \xE0 mostra. Cada turbante pode ganhar outra cor.</p>' + this.context("headwear", e.draft.headwear) + this.choices("headwear", headwear) + this.colorControl("headwear", "Cor do turbante ou gorro") + '<h3>Combine seus acess\xF3rios</h3><div class="salon-accessory-options">' + accessories.map(([id, name]) => `<article><button data-salon-accessory="${id}" aria-pressed="${e.draft.accessories[id]}"><canvas width="80" height="90" data-salon-thumb="${id}" data-salon-thumb-kind="accessory"></canvas><span>${esc(name)}</span><b>${e.draft.accessories[id] ? "\u2713 Usando" : "+ Adicionar"}</b></button>${this.colorControl(id, "Cor \xB7 " + name.toLowerCase())}${this.context("accessory", id)}</article>`).join("") + "</div>";
        }
        V.$("#salon-options-body").innerHTML = html;
        V.$$("[data-salon-choice]").forEach((b) => b.onclick = () => this.change((d) => {
          const kind = b.dataset.salonKind;
          d[kind] = b.dataset.salonChoice;
          if (kind === "hair") d.headwear = "none";
          if (kind === "headwear" && d.headwear !== "none") d.accessories.band = false;
        }));
        V.$$("[data-salon-accessory]").forEach((b) => b.onclick = () => this.change((d) => {
          const key = b.dataset.salonAccessory;
          d.accessories[key] = !d.accessories[key];
          if (key === "band" && d.accessories.band) d.headwear = "none";
        }));
        V.$$("[data-salon-color]").forEach((b) => b.onclick = () => this.change((d) => d.colors[b.dataset.salonColorKey] = b.dataset.salonColor));
        V.$$("[data-salon-custom]").forEach((input) => input.oninput = () => {
          e.draft.enabled = true;
          e.draft.colors[input.dataset.salonCustom] = input.value;
          for (const b of V.$$("[data-salon-color-key]")) if (b.dataset.salonColorKey === input.dataset.salonCustom) {
            const selected = b.dataset.salonColor === input.value;
            b.setAttribute("aria-pressed", String(selected));
            b.textContent = selected ? "\u2713" : "";
          }
          this.thumbs();
          this.sync();
        });
        V.$$("[data-salon-inspect]").forEach((b) => b.onclick = () => this.inspect(b.dataset.salonInspect));
        const search = V.$("#salon-outfit-search");
        if (search) {
          const filter = () => {
            e.filter = search.value;
            for (const b of V.$$("[data-salon-choice]")) b.hidden = !V.Interface.normalize(b.textContent).includes(V.Interface.normalize(e.filter));
          };
          search.oninput = filter;
          filter();
        }
        this.thumbs();
      },
      thumbs() {
        const e = this.editor;
        V.$$("[data-salon-thumb]").forEach((canvas) => {
          const look = copy(e.draft), key = canvas.dataset.salonThumb, kind = canvas.dataset.salonThumbKind;
          look.enabled = true;
          if (kind === "accessory") {
            look.hair = "short";
            look.facepaint = "none";
            for (const [id] of accessories) look.accessories[id] = id === key;
            look.headwear = "none";
          } else {
            look[kind] = key;
            if (kind === "hair") {
              look.headwear = "none";
              look.accessories.band = false;
              look.accessories.glasses = false;
            }
            if (kind === "headwear") {
              look.accessories.band = false;
              look.hair = "none";
            }
            if (kind === "facepaint") {
              look.hair = "none";
              look.headwear = "none";
              look.accessories.glasses = false;
              look.accessories.band = false;
            }
          }
          const c = canvas.getContext("2d");
          c.clearRect(0, 0, 80, 90);
          this.draw(c, V.state.character, look, 40, kind === "facepaint" ? 132 : 86, kind === "facepaint" ? 160 : 78, 0, 0, { stock: "sprite" });
        });
      },
      sync() {
        const e = this.editor;
        if (!e) return;
        V.$("#salon-look-description").textContent = this.describe(e.draft);
        V.$("#salon-preview-direction").textContent = ["Frente", "Lado esquerdo", "Lado direito", "Costas"][e.direction];
        V.$("#salon-look-apply").disabled = e.loading;
        V.$("#salon-avatar-preview").setAttribute("aria-busy", String(e.loading));
        V.$("#salon-look-status").textContent = e.loading ? "Carregando a arte do provador\u2026" : JSON.stringify(e.draft) === JSON.stringify(e.initial) ? "Trocas gratuitas \xB7 visual salvo neste perfil" : "Visual em pr\xE9via \xB7 toque em Aplicar visual para salvar";
      },
      preview() {
        const e = this.editor, canvas = V.$("#salon-avatar-preview");
        if (!e || !canvas) return;
        const c = canvas.getContext("2d");
        c.imageSmoothingEnabled = false;
        c.fillStyle = "#e5e7d9";
        c.fillRect(0, 0, 320, 300);
        c.fillStyle = "#faf6e766";
        c.beginPath();
        c.moveTo(20, 10);
        c.lineTo(100, 10);
        c.lineTo(300, 270);
        c.lineTo(220, 270);
        c.fill();
        if (!e.closeup) {
          c.fillStyle = "#c7b696";
          c.fillRect(0, 250, 320, 50);
          V.SceneShadows.contact(c, 160, 263, 43, 9, 0.17);
        }
        const time = (performance.now() - e.start) / 1e3, frame = e.walk && !V.settings.reducedMotion ? Math.floor(time * 8) % 4 : 0;
        this.drawPreview(c, V.state.character, e.draft, e.direction, frame, e.closeup);
      }
    };
    V.Assets.addLoader("player-appearance:load:1", function() {
      return A.load();
    });
    V.Assets.sprite = function(c, id, x, y, row = 0, frame = 0, size = 48) {
      const look = A.look();
      if (!A.npcScope && id === V.state?.character && look.enabled && A.sheet(look, id)) {
        return A.draw(c, id, look, x, y + 5, size, row, frame, { stock: "sprite" });
      }
      return A.originalSprite(c, id, x, y, row, frame, size);
    };
    const part = V.Assets.spritePart.bind(V.Assets);
    V.Assets.spritePart = function(c, id, frame, row, height, x, y, width, drawHeight) {
      const look = A.look();
      if (A.npcScope || id !== V.state?.character || !look.enabled || !A.sheet(look, id)) return part(c, id, frame, row, height, x, y, width, drawHeight);
      const sourceHeight = width * V.clamp(height, 0, 1);
      if (!sourceHeight || !drawHeight) return;
      c.save();
      c.translate(Math.round(x), Math.round(y));
      c.beginPath();
      c.rect(-width / 4, -width / 2, width * 1.5, drawHeight + width / 2);
      c.clip();
      c.scale(1, drawHeight / sourceHeight);
      A.draw(c, id, look, width / 2, width * 60 / 64, width, row, frame);
      c.restore();
    };
    V.Animations.draw = function(c, id, action, x, y, size = 96, time = V.Engine.time, flip = false, fit = false, loop) {
      return A.animation(c, id, action, x, y, size, time, flip, fit, loop);
    };
    const render = V.Player.render.bind(V.Player);
    V.Player.render = function(c) {
      A.scope++;
      try {
        return render(c);
      } finally {
        A.scope--;
      }
    };
    V.Hooks.around(V.Cozy, "drawObject", "player-appearance:drawObject:1", (npcDraw) => function(c, o, ...args) {
      const npc = V.Cozy.person(o);
      if (npc) A.npcScope++;
      try {
        return npcDraw(c, o, ...args);
      } finally {
        if (npc) A.npcScope--;
      }
    });
    const character = V.Progress.character.bind(V.Progress);
    V.Progress.character = function(...args) {
      character(...args);
      const profile = V.$(".adv-profile");
      if (profile) {
        const button = document.createElement("button");
        button.id = "player-appearance";
        button.className = "secondary";
        button.textContent = "Visual e acess\xF3rios";
        button.onclick = () => V.Salon.overview();
        profile.after(button);
      }
    };
    const customize = V.Game.customize.bind(V.Game);
    V.Game.customize = function(back = null) {
      return V.Salon?.overview(back);
    };
    A.emblem = customize;
  })();
});
