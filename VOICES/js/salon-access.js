/* Registered module: salon-access */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("salon-access", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  "use strict";
  const V = window.V, W = V.World, Salon = V.Salon, A = V.Appearance;
  const Avatar = V.PersonalizedAvatar, travel = V.FastTravel;
  const id = Salon.id;

  function available() {
    return V.state && V.Game.screen === "game" && V.Game.mode === "explore" &&
      !V.Dialogue.active && !V.SceneEditor?.active;
  }

  function editor(target, {tab, draft} = {}, afterApply = null) {
    return Avatar.open({
      look: draft || Avatar.look(target.id, target.state),
      tab,
      title: Avatar.uses(target.id, target.state) ? "Editar visual personalizado" : "Experimentar visual personalizado",
      apply: look => target.run(() => {
        Avatar.apply(target.id, look);
        return afterApply ? afterApply() : true;
      })
    });
  }

  const Gate = V.SalonAccess = {
    request(resume, options) {
      if (!available()) return false;
      const target = Avatar.target();
      if (Avatar.uses(target.id)) return resume ? resume() : editor(target, options);
      V.UI.modal(
        "Usar o visual personalizado?", "SALÃO ÍRIS",
        "<p>Experimente um visual no provador. A troca só acontece ao escolher <strong>Aplicar visual</strong>. Seu nome e progresso continuam no mesmo perfil.</p>",
        '<button class="secondary" id="salon-access-cancel">Voltar</button><button class="primary" id="salon-access-preview">Experimentar visual</button>'
      );
      V.$(".modal").classList.add("salon-conversion");
      V.$("#salon-access-cancel").onclick = () => V.UI.close();
      V.$("#salon-access-preview").onclick = () => target.run(() => editor(target, options, resume));
      return false;
    }
  };

  const load = W.load.bind(W);
  W.load = function(map, ...args) {
    return map === id && !Avatar.uses(V.state?.character) ? Gate.request(() => load(map, ...args)) : load(map, ...args);
  };
  const route = travel.travel.bind(travel);
  travel.travel = function(map, ...args) {
    return map === id && !Avatar.uses(V.state?.character) ? Gate.request(() => route(map, ...args)) : route(map, ...args);
  };
  const status = travel.status.bind(travel);
  travel.status = function(map) {
    const result = status(map);
    if (map !== id || !result.allowed || result.closed) return result;
    return {
      ...result,
      label: Avatar.uses(V.state?.character) ? "Editar visual personalizado" : "Experimentar o visual personalizado",
      button: Avatar.uses(V.state?.character) ? "Visitar o salão" : "Experimentar visual"
    };
  };

  A.open = (tab, options = {}) => Gate.request(null, {tab, draft:options.draft});
  for (const key of ["greet", "wash"]) {
    const action = Salon[key].bind(Salon);
    Salon[key] = (...args) => Gate.request(() => action(...args));
  }
  const visit = V.SalonCollection.visit.bind(V.SalonCollection);
  V.SalonCollection.visit = function(tab, draft) {
    return Avatar.uses(V.state?.character) ? visit(tab, draft) : Gate.request(() => route(id), {tab, draft});
  };

  V.Hooks.around(V.Game, "startGame", "salon-access:startGame", start => function(...args) {
    const state = V.state;
    if (state?.map === id && !Avatar.uses(state.character, state)) {
      state.map = "market";
      state.position = null;
    }
    // Saves made in the old salon may also contain independent positions for a duo.
    const roster = state?.playerCharacters || V.settings?.playerCharacters || [];
    const players = state?.duoWorld?.players;
    for (const [i, actor] of (Array.isArray(players) ? players : []).entries()) {
      if ((actor?.map || state.duoWorld.map) !== id || Avatar.uses(roster[i] || state.character, state)) continue;
      players[i] = {map:"market", dir:actor?.dir};
    }
    return start(...args);
  });
});
