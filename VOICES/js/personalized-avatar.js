/* Registered module: personalized-avatar */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("personalized-avatar", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  "use strict";
  const V = window.V, art = V.PersonalizedArt, fields = V.PersonalizedAvatarFields;
  const allowed = Object.fromEntries(fields.map(({key, options}) => [key, new Set(options.map(([id]) => id))]));
  const defaults = Object.freeze(Object.fromEntries(fields.map(({key, options}) => [key, options[0][0]])));
  const cleanLooks = new WeakMap();
  const directions = ["Frente", "Esquerda", "Direita", "Costas"], idle = [0, 3, 3, 0];
  const esc = V.escape;
  let backgroundLoad;
  const preload = () => backgroundLoad ??= art.load().catch(() => null);
  const catalogOutfits = {
    cardigan:{outfit:"cardigan"}, "printed-blouse":{outfit:"ankaraShirt"}, baiana:{look:"refPrintSet"},
    "wrap-dress":{look:"wrapDress"}, "flowing-dress":{look:"sundress"}, "loose-shirt":{outfit:"wovenTunic"},
    "long-skirt":{pants:"ankaraSkirt"}, "cropped-jacket":{outfit:"crop"}, agbada:{look:"refBlackDress"},
    "tunic-yellow":{look:"refOchreSet"}, "tunic-black":{look:"refBlackSet"}, "dress-redgreen":{look:"ankaraMaxi"},
    "dress-yellow":{look:"refGoldDress"}, "dress-black":{look:"refBlackDress"}, "dress-teal":{look:"refCubeDress"},
    "dress-green":{look:"refShellDress"}, overalls:{outfit:"oxford",pants:"cargo"}
  };
  const catalogHairs = {nago:"cornrows", twists:"twists", braids:"boxBraids", locs:"longLocs", afro:"roundAfro", bun:"puff"};
  const catalogHeadwear = {"front-knot":"turbanGold","side-fold":"refOchreWrap","high-fold":"refCubeWrap",
    "tied-back":"bandana","embroidered-cap":"refIvoryCap",none:"none"};

  function fieldMarkup({key, label, options}, value) {
    let currentGroup;
    let html = "";
    for (const [id, text, group] of options) {
      if (group !== currentGroup) {
        if (currentGroup) html += "</optgroup>";
        if (group) html += `<optgroup label="${esc(group)}">`;
        currentGroup = group;
      }
      html += `<option value="${esc(id)}"${id === value ? " selected" : ""}>${esc(text)}</option>`;
    }
    if (currentGroup) html += "</optgroup>";
    return `<label class="field">${esc(label)}<select name="${key}">${html}</select></label>`;
  }

  function drawPortrait(canvas, image) {
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingEnabled = true;
    c.drawImage(image, 24, 3, 80, 80, 0, 0, canvas.width, canvas.height);
  }

  const Avatar = V.PersonalizedAvatar = {
    defaults,
    normalized(value) {
      const look = {};
      for (const key of Object.keys(defaults)) {
        look[key] = allowed[key].has(value?.[key]) ? value[key] : defaults[key];
      }
      return look;
    },
    uses(id, state = V.state) {
      return id === V.PersonalizedCharacter ||
        !!(V.PlayableCharacters.includes(id) && state?.personalizedLooks &&
          Object.hasOwn(state.personalizedLooks, id) && state.personalizedLooks[id]);
    },
    look(id, state = V.state) {
      const saved = state?.personalizedLooks?.[id];
      if (!saved || typeof saved !== "object") return defaults;
      if (!cleanLooks.has(saved)) cleanLooks.set(saved, this.normalized(saved));
      return cleanLooks.get(saved);
    },
    withPreset(preset) {
      const look = {...this.look(V.state?.character)};
      const clothes = catalogOutfits[preset.outfit];
      if (clothes) Object.assign(look, {look:"separates"}, clothes);
      if (catalogHairs[preset.hair]) look.hair = catalogHairs[preset.hair];
      if (catalogHeadwear[preset.headwear]) look.head = catalogHeadwear[preset.headwear];
      if (preset.facepaint) look.face = "paint";
      if (preset.accessories?.band) look.head = "bandana";
      if (preset.accessories?.pano) look.neck = "kerchief";
      return this.normalized(look);
    },
    target() {
      const state = V.state, id = state?.character;
      const index = V.DuoWorld?.context ?? -1;
      return {
        state, id,
        run(action) {
          if (V.state !== state || V.Game.screen !== "game" || !id) return false;
          if (index >= 0) {
            if (V.DuoWorld?.actors[index]?.character !== id) return false;
            return V.DuoWorld.withActor(index, action);
          }
          return V.state.character === id ? action() : false;
        }
      };
    },
    apply(id, look) {
      V.state.personalizedLooks = { ...V.state.personalizedLooks, [id]: this.normalized(look) };
      V.Save.save();
      V.Game.updateHUD();
      V.DuoWorld?.labels();
      V.UI.toast("Visual personalizado aplicado.");
    },
    pose(id, row = 0, frame = 0) {
      if (!art.ready) {
        preload();
        return null;
      }
      return art.frame(V.clamp(Math.trunc(row) || 0, 0, 5), (Math.trunc(frame) % 4 + 4) % 4, this.look(id));
    },
    open({look, title = "Seu visual personalizado", tab, apply, cancel} = {}) {
      const draft = this.normalized(look);
      const sections = [...new Set(fields.map(field => field.section))];
      const initialSection = {hair:"Cabelo", outfit:"Roupa", accessories:"Acessórios", paint:"Rosto"}[tab] || "Cabelo";
      V.UI.modal(title, "SALÃO ÍRIS", `<div class="personalized-editor">
        <section class="personalized-stage" aria-label="Prévia do personagem">
          <div class="personalized-directions" aria-label="Direção">${directions.map((name, i) => `<button type="button" class="secondary" data-personalized-direction="${i}" aria-pressed="${i === 0}">${name}</button>`).join("")}</div>
          <label class="field">Animação<select id="personalized-motion"><option value="idle">Repouso</option><option value="walk">Caminhada</option><option value="read">Ler o caderno</option><option value="cheer">Comemorar</option></select></label>
          <div class="personalized-previews">
            <figure><figcaption>Arte base</figcaption><canvas width="128" height="128" id="personalized-stock" aria-label="Arte base do personagem"></canvas></figure>
            <figure><figcaption>Novo visual</figcaption><canvas width="128" height="128" id="personalized-preview" aria-label="Visual personalizado"></canvas></figure>
          </div>
          <p role="status" id="personalized-status"></p>
          <button type="button" class="secondary" id="personalized-retry" hidden>Tentar carregar novamente</button>
        </section>
        <form id="personalized-fields">
          ${sections.map(section => `<fieldset><legend>${esc(section)}</legend>${fields.filter(field => field.section === section).map(field => fieldMarkup(field, draft[field.key])).join("")}</fieldset>`).join("")}
        </form>
      </div>`, '<button id="personalized-cancel" class="secondary">Voltar</button><button id="personalized-apply" class="primary">Aplicar visual</button>', true);
      const modal = V.$(".modal"), form = V.$("#personalized-fields");
      modal.classList.add("personalized-modal");
      const accept = V.$("#personalized-apply"), status = V.$("#personalized-status"), retry = V.$("#personalized-retry");
      const stock = V.$("#personalized-stock").getContext("2d"), preview = V.$("#personalized-preview").getContext("2d");
      const motion = V.$("#personalized-motion");
      let direction = 0, start = performance.now(), last = "", raf = 0, accepted = false;
      const buttons = Array.from(modal.querySelectorAll("[data-personalized-direction]"));
      const update = () => {
        form.elements.outfit.disabled = draft.look !== "separates";
        form.elements.pants.disabled = draft.look !== "separates";
        buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === direction)));
        last = "";
      };
      const boot = () => {
        accept.disabled = true;
        retry.hidden = true;
        status.textContent = "Carregando a arte do provador…";
        art.load().then(() => {
          if (!modal.isConnected) return;
          accept.disabled = false;
          status.textContent = "";
          update();
        }).catch(() => {
          if (!modal.isConnected) return;
          status.textContent = "Não foi possível carregar o provador.";
          retry.hidden = false;
        });
      };
      const tick = (time) => {
        if (!modal.isConnected) return;
        if (art.ready) {
          const action = motion.value, frontGesture = action === "read" || action === "cheer";
          const moves = action === "walk" || frontGesture && direction === 0;
          const row = direction === 0 && frontGesture ? action === "read" ? 4 : 5 : direction;
          const step = Math.floor(Math.max(0, time - start) / (action === "read" ? 400 : action === "cheer" ? 205 : 150)) % 4;
          const frame = moves && !V.settings.reducedMotion ? frontGesture ? [0, 1, 2, 1][step] : step : row < 4 ? idle[direction] : 0;
          const key = row + ":" + frame;
          if (key !== last) {
            last = key;
            for (const [c, image] of [[stock, art.stock(row, frame)], [preview, art.frame(row, frame, draft)]]) {
              c.clearRect(0, 0, 128, 128);
              if (image) c.drawImage(image, 0, 0);
            }
          }
          const message = frontGesture && direction !== 0 ? "Esta animação aparece de frente." : "";
          if (status.textContent !== message) status.textContent = message;
        }
        raf = requestAnimationFrame(tick);
      };
      form.onsubmit = event => event.preventDefault();
      form.onchange = event => {
        const {name, value} = event.target;
        if (allowed[name]?.has(value)) draft[name] = value;
        update();
      };
      motion.onchange = () => { start = performance.now(); update(); };
      buttons.forEach((button, i) => button.onclick = () => { direction = i; update(); });
      retry.onclick = boot;
      V.$("#personalized-cancel").onclick = () => V.UI.close();
      accept.onclick = () => {
        if (!art.ready) return;
        accepted = true;
        const value = this.normalized(draft);
        V.UI.close();
        apply?.(value);
      };
      V.UI.onClose = () => {
        cancelAnimationFrame(raf);
        if (!accepted && cancel) queueMicrotask(cancel);
      };
      const group = Array.from(form.querySelectorAll("fieldset")).find(el => el.firstElementChild.textContent === initialSection);
      if (initialSection !== "Cabelo") group?.scrollIntoView({block:"nearest"});
      update();
      boot();
      raf = requestAnimationFrame(tick);
      return true;
    }
  };

  function paintPlayer(c, frame, x, y, size, action, time) {
    c.save();
    c.imageSmoothingEnabled = true;
    c.translate(Math.round(x), Math.round(y));
    if (action === "sleep") c.rotate(-Math.PI / 2);
    if (action === "dance" && !V.settings.reducedMotion) {
      c.translate(0, Math.sin(time * 7) * 1.4);
      c.rotate(Math.sin(time * 5) * .045);
    }
    if (action === "swim" || action === "sit") {
      c.beginPath();
      c.rect(-size / 2, -size, size, size * (action === "swim" ? .68 : .86));
      c.clip();
    }
    c.drawImage(frame, -size / 2, -size * .934, size, size);
    c.restore();
    return true;
  }
  const A = V.Appearance;
  const canPaint = id => !A.npcScope && Avatar.uses(id);
  const sprite = V.Assets.sprite.bind(V.Assets);
  V.Assets.sprite = function(c, id, x, y, row = 0, frame = 0, size = 48) {
    const pose = canPaint(id) && Avatar.pose(id, row, frame);
    return pose ? paintPlayer(c, pose, x, y + 5, size) : sprite(c, id, x, y, row, frame, size);
  };
  const part = V.Assets.spritePart.bind(V.Assets);
  V.Assets.spritePart = function(c, id, frame, row, height, x, y, width, drawHeight) {
    const pose = canPaint(id) && Avatar.pose(id, row, frame);
    if (!pose) return part(c, id, frame, row, height, x, y, width, drawHeight);
    return c.drawImage(pose, 0, 0, 128, 128 * V.clamp(height, 0, 1), Math.round(x), Math.round(y), width, drawHeight);
  };
  const animation = V.Animations.draw.bind(V.Animations);
  V.Animations.draw = function(c, id, action, x, y, size = 96, time = V.Engine.time, flip = false, fit = false, loop) {
    if (!canPaint(id)) return animation(c, id, action, x, y, size, time, flip, fit, loop);
    const t = Math.max(0, time || 0), step = V.settings.reducedMotion ? 0 : Math.floor(t * 8) % 4;
    const walking = ["walk", "walkBack", "dance", "spin"].includes(action);
    const standing = ["idle", "ready", "sit", "sleep", "think", "swim"].includes(action);
    let row = A.scope && V.Player.data ? V.Player.data.dir : flip ? 1 : 0;
    if (action === "walkBack") row = 3;
    if (action === "spin") row = [0, 2, 3, 1][step];
    if (!standing && !walking) row = action === "heal" ? 5 : 4;
    const pose = Avatar.pose(id, row, walking || !standing ? step : idle[row]);
    return pose ? paintPlayer(c, pose, x, y, size, action, t) : animation(c, id, action, x, y, size, time, flip, fit, loop);
  };
  const appearance = A.draw.bind(A);
  A.draw = function(c, id, look, x, y, size = 64, row = 0, frame = 0, options = {}) {
    const pose = canPaint(id) && Avatar.pose(id, row, frame);
    return pose ? paintPlayer(c, pose, x, y, size, options.action, options.time || 0) :
      appearance(c, id, look, x, y, size, row, frame, options);
  };
  const stockPortrait = V.UI.drawPortrait.bind(V.UI);
  V.UI.drawPortrait = function(canvas, id, expression = 0, fallback = null) {
    if (!canvas || !Avatar.uses(id)) return stockPortrait(canvas, id, expression, fallback);
    const row = Number(expression) === 1 ? 5 : 0;
    const image = Avatar.pose(id, row, 0);
    if (image) return drawPortrait(canvas, image);
    stockPortrait(canvas, id, expression, fallback);
    preload().then(loaded => {
      if (loaded && canvas.isConnected && Avatar.uses(id)) drawPortrait(canvas, Avatar.pose(id, row, 0));
    });
  };
  const updateHUD = V.Game.updateHUD.bind(V.Game), portraits = new Map();
  V.Game.updateHUD = function(...args) {
    const result = updateHUD(...args), id = V.state?.character;
    if (!Avatar.uses(id)) return result;
    const image = Avatar.pose(id);
    if (!image) {
      const state = V.state;
      preload().then(loaded => {
        if (loaded && V.state === state && V.state?.character === id) V.Game.updateHUD();
      });
      return result;
    }
    const key = JSON.stringify(Avatar.look(id));
    if (!portraits.has(key)) {
      const canvas = Object.assign(document.createElement("canvas"), {width:80, height:80});
      drawPortrait(canvas, image);
      if (portraits.size >= 16) portraits.delete(portraits.keys().next().value);
      portraits.set(key, canvas.toDataURL("image/png"));
    }
    V.$("#hud-portrait").src = portraits.get(key);
    return result;
  };
});
