/* Registered module: simple-interface */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("simple-interface", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  /* Six named buttons instead of fourteen unnamed icons. The others live in "Mais";
     every keyboard shortcut keeps working. */
  (function simpleInterface() {
    "use strict";
    const V = window.V;
    const main = ["inventory-button", "map-button", "objectives-button", "challenges-button", "glossary-button"], short = { "inventory-button": "Mochila", "map-button": "Mapa", "objectives-button": "Missões", "challenges-button": "Desafios", "glossary-button": "PIX", "journal-button": "Diário", "notebook-button": "Caderno", "heritage-button": "Vozes", "houses-button": "Casas", "gallery-button": "Arquivo", "companions-button": "Equipe", "historio-button": "Historiógrafo", "character-button": "Personagem", "help-button": "Ajuda" };
    const S = V.SimpleInterface = {
      open: false,
      toggle(open = !this.open) {
        const box = V.$("#tools-more"), button = V.$("#more-button");
        if (!box || !button) return;
        this.open = open;
        box.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
        if (open) box.querySelector("button")?.focus({ preventScroll: true });
      },
      arrange() {
        const nav = V.$(".game-toolbar .tools");
        if (!nav) return;
        let box = V.$("#tools-more"), more = V.$("#more-button");
        if (!box) {
          box = document.createElement("div");
          box.id = "tools-more";
          box.className = "tools-more";
          box.hidden = true;
          box.setAttribute("role", "group");
          box.setAttribute("aria-label", "Mais opções");
          more = document.createElement("button");
          more.id = "more-button";
          more.className = "more-button";
          more.type = "button";
          more.dataset.short = "Mais";
          more.setAttribute("aria-label", "Mais opções");
          more.setAttribute("aria-expanded", "false");
          more.setAttribute("aria-controls", "tools-more");
          more.innerHTML = '<i aria-hidden="true"></i>';
          more.onclick = () => this.toggle();
          box.addEventListener("click", (e) => e.target.closest("button") && this.toggle(false));
          nav.append(more, box);
        }
        for (const b of [...nav.children]) if (b.tagName === "BUTTON" && b !== more && !main.includes(b.id)) box.append(b);
        // Move only what is out of place: the interface watches this list for changes.
        const order = main.map((id) => V.$("#" + id)).filter(Boolean);
        if (order.some((b, i) => nav.children[i] !== b)) nav.prepend(...order);
        for (const b of nav.querySelectorAll("button")) if (short[b.id] && b.dataset.short !== short[b.id]) b.dataset.short = short[b.id];
      }
    };
    for (const owner of [V.CityMenus, V.Interface, V.IllustratedInterface]) for (const name of ["toolbar", "enhanceToolbar"]) if (typeof owner?.[name] === "function") {
      const run = owner[name].bind(owner);
      owner[name] = function(...args) {
        const out = run(...args);
        S.arrange();
        return out;
      };
    }
    // PIX may point to a button that now lives inside the drawer: open it first.
    const show = V.GuideOverlay.show.bind(V.GuideOverlay);
    V.GuideOverlay.show = function(owner, d) {
      const inside = d?.target && [...document.querySelectorAll(d.target)].some((el) => el.closest("#tools-more"));
      if (inside !== S.open && (inside || S.byGuide)) S.toggle(!!inside);
      S.byGuide = !!inside;
      return show(owner, d);
    };
    document.addEventListener("pointerdown", (e) => {
      if (S.open && !S.byGuide && !e.target.closest("#tools-more,#more-button")) S.toggle(false);
    });
    const modal = V.UI.modal.bind(V.UI);
    V.UI.modal = function(...args) {
      if (S.open && !S.byGuide) S.toggle(false);
      return modal(...args);
    };
    // The first scene opens at the museum door, and its tall drawing hid whoever stands behind it.
    const intro = V.Game.intro.bind(V.Game);
    V.Game.intro = function(...args) {
      const p = V.Player.data, door = V.World.current.objects.find((o) => o.type === "exit" && Math.abs(o.x - p.x) < 30 && o.y > p.y && o.y - p.y < 110);
      if (door) p.y -= 56;
      return intro(...args);
    };
    V.Hooks.around(V.Game, "init", "simple-interface:init:1", (init) => async function(...args) {
      const out = await init(...args);
      S.arrange();
      return out;
    });
  })();
});
