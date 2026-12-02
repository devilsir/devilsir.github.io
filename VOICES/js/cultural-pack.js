/* Registered module: cultural-pack */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("cultural-pack", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, C = V.Cozy, E = V.SceneEditor;
    const atlas = "assets/tilesets/voices-cultural-pack.png?v=chita-opacity1";
    const previous = { load: V.Assets.load.bind(V.Assets), prop: C.prop.bind(C), place: E.place.bind(E) };
    V.Hooks.around(V.Assets, "load", "cultural-pack:load:1", () => async function() {
      await Promise.all([previous.load(), new Promise((resolve) => {
        const img = V.Assets.image();
        img.onload = () => {
          this.images["cultural-pack"] = img;
          V.EditorMaterials.images["cultural-pack"] = img;
          resolve();
        };
        img.onerror = () => {
          this.errors.push("assets/tilesets/voices-cultural-pack.png");
          resolve();
        };
        img.src = atlas;
        V.AssetLoader.register(img, resolve);
      })]);
      return this.errors;
    });
    C.prop = function(ctx, family, index, x, y, size = 48, materials = null) {
      if (family === "cultural-pack") {
        const img = V.Assets.images["cultural-pack"];
        if (img && Number.isInteger(index) && index >= 0 && index < 168) ctx.drawImage(img, index % 8 * 32, Math.floor(index / 8) * 32, 32, 32, Math.round(x), Math.round(y), size, size);
        return;
      }
      return previous.prop(ctx, family, index, x, y, size, materials);
    };
    E.place = function(x, y) {
      const a = V.sceneAssets[this.asset], interacting = this.tool === "interaction" && a?.family === "cultural-pack" && a?.category === "personalidades negras";
      previous.place(x, y);
      if (!interacting || this.selection?.kind !== "scene") return;
      const scene = this.design().scenes.find((o) => o.id === this.selection.id);
      if (!scene) return;
      scene.kind = "notice";
      scene.title = a.name;
      scene.text = V.culturalPackBios[a.name] || "Este retrato precisa de uma ficha de autoria, trajet\xF3ria e fontes antes de entrar na mostra.";
      this.refresh();
    };
  })();
});
