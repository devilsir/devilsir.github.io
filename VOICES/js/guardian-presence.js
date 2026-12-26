/* Registered module: guardian-presence */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("guardian-presence", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function guardianPresenceModule() {
    "use strict";
    const V = window.V, A = V.Animations, clamp = (n) => V.clamp(n, 0, 1);
    const G = V.GuardianPresence = {
      masks: new WeakMap(),
      playback: new WeakMap(),
      motion(o) {
        const active = o.animationUntil > V.Engine.time, action = active ? o.animation : o.walking ? "walk" : V.Story.pulseTime > 0 ? "cast" : "idle";
        let state = this.playback.get(o);
        if (!state || state.action !== action || state.explicit !== active || active && state.start !== o.animationStart) {
          state = { action, explicit: active, start: active ? o.animationStart : V.Engine.time };
          this.playback.set(o, state);
        }
        const time = !active && action === "walk" && Number.isFinite(o.walkDistance) ? o.walkDistance / 96 * 8 / 10 : Math.max(0, V.Engine.time - state.start);
        return { action, time };
      },
      state(o) {
        const raw = o.vanishTime > 0 ? clamp(o.vanishTime / 0.75) : o.appearTime > 0 ? clamp(1 - o.appearTime / 0.8) : 1, alpha = raw * raw * (3 - 2 * raw);
        return { alpha, edge: Math.sin(Math.PI * raw), transition: o.vanishTime > 0 || o.appearTime > 0 };
      },
      mask(img) {
        let mask = this.masks.get(img);
        if (!mask) {
          mask = document.createElement("canvas");
          mask.width = img.width;
          mask.height = img.height;
          const ctx = mask.getContext("2d");
          for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.drawImage(img, dx, dy);
          ctx.globalCompositeOperation = "source-in";
          ctx.fillStyle = "#ffe9a5";
          ctx.fillRect(0, 0, mask.width, mask.height);
          ctx.globalCompositeOperation = "destination-out";
          ctx.drawImage(img, 0, 0);
          this.masks.set(img, mask);
        }
        return mask;
      },
      rim(ctx, o, action, x, y, size, time, state) {
        if (!state.transition) return;
        const key = "actions-zambeto", img = V.Assets.images[key];
        if (!V.Assets.ready(img)) return;
        const pose = A.frame("zambeto", action, time), row = pose.row, frame = pose.index, mask = this.mask(img);
        ctx.save();
        ctx.globalAlpha = state.edge * (V.settings.reducedFlash ? 0.42 : 0.82);
        ctx.shadowColor = "#e9c77f";
        ctx.shadowBlur = V.settings.reducedMotion ? 5 : 11;
        V.SpriteFrames.draw(ctx, mask, key, row, frame, x, y, size, o.dir === 1);
        ctx.restore();
        if (V.settings.reducedMotion || V.settings.reducedFlash) return;
        ctx.save();
        ctx.globalAlpha = state.edge * 0.7;
        for (let i = 0; i < 12; i++) {
          const phase = i * 2.399 + time * 0.6, px = x + Math.cos(phase) * size * (0.31 + i % 3 * 0.055), py = y - size * 0.5 + Math.sin(phase) * size * 0.43;
          ctx.fillStyle = i % 3 ? "#efd18a" : "#9cd9cd";
          ctx.fillRect(Math.round(px), Math.round(py), i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
        }
        ctx.restore();
      }
    };
    const draw = V.Story.draw.bind(V.Story);
    V.Story.draw = function(ctx, o, cam) {
      if (o.type !== "zambeto") return draw(ctx, o, cam);
      if (!this.visible(o)) return true;
      const x = o.x - cam.x, y = o.y - cam.y, motion = G.motion(o), { action, time } = motion, state = G.state(o);
      ctx.save();
      ctx.globalAlpha = state.alpha;
      ctx.fillStyle = "#15262a44";
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 36, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      G.rim(ctx, o, action, x, y + 10, 150, time, state);
      ctx.save();
      ctx.globalAlpha = state.alpha;
      if (!A.draw(ctx, "zambeto", action, x, y + 10, 150, time, o.dir === 1)) {
        const img = V.Assets.images.zambeto;
        if (!V.Assets.ready(img)) {
          if (V.AssetLoader.byImage.get(img)?.state === "deferred") V.AssetLoader.request(img);
        } else ctx.drawImage(img, (o.frame || 0) % 4 * 128, (o.dir || 0) * 144, 128, 144, Math.round(x - 59), Math.round(y - 123), 118, 133);
      }
      if (V.World.nearest?.id === o.id) V.Living.marker(ctx, x, y - 139, "E", "#e8cc82");
      ctx.restore();
      return true;
    };
  })();
});
