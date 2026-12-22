import { RouteGuide, drawGuideArrow } from "./navigation.js";
import { REGIONS, ROUTES, asset, characterArt, formSprite, mobSprite } from "./data.js";
import { TOWER_CONFIG } from "./tower_data.js";
import { generateTowerFloor } from "./tower_generator.js";
import { normalizePropPresentation, propBlocksPoint, propCollisionBounds, propShadowSpec, propSortY, propVisualBounds } from "./prop_presentation.js";

const now = () => globalThis.performance?.now?.() || Date.now();
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const unique = (values) => [...new Set(values.filter(Boolean))];
const key = (x, y) => `${x},${y}`;
const visualNoise = (seed, x, y, salt = 0) => {
  let value = (Number(seed) || 0) ^ Math.imul(x + salt * 17, 374761393) ^ Math.imul(y - salt * 29, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return (value ^ (value >>> 16)) >>> 0;
};
const CELL = TOWER_CONFIG.cellSize;
const FLYING = new Set(["fada_gelo", "espectro_cinzas", "dragao_fogo", "dragao_pedra", "harpia_deserto", "pirata_fantasma", "agua_viva_abissal", "corvo_sombrio", "dragao_tempestade", "aguia_tempestade", "arraia_eletrica", "elemental_nuvem"]);
const ROMAN = ["I", "II", "III", "IV", "V"];

const TOWER_CORE_SPRITES = Object.freeze({
  entrance: "./assets/pixel/torre_core/portal_entrada.webp",
  exitLocked: "./assets/pixel/torre_core/portal_saida_selado.webp",
  exitOpen: "./assets/pixel/torre_core/portal_saida_aberto.webp",
  chest: "./assets/pixel/torre_core/bau_organico.webp",
  rest: "./assets/pixel/torre_core/fonte_repouso.webp",
  "living-altar": "./assets/pixel/torre_core/altar_vivo.webp",
  node: "./assets/pixel/torre_core/no_comando.webp",
  valve: "./assets/pixel/torre_core/valvula_organica.webp",
  rune: "./assets/pixel/torre_core/runa_torre.webp",
  echo: "./assets/pixel/torre_core/eco_memoria.webp",
  memory: "./assets/pixel/torre_core/eco_memoria.webp",
  event: "./assets/pixel/torre_core/eco_memoria.webp",
  choice: "./assets/pixel/torre_core/eco_memoria.webp",
  key: "./assets/pixel/torre_core/runa_torre.webp",
});

export class TowerEngine {
  constructor({ canvas, minimap, getState, cache, audio, onEncounter, onInteract, onAdvance, onReturn, onHud, onPrompt, onLoading, onObjective, onFloorReady }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.minimap = minimap;
    this.mctx = minimap.getContext("2d");
    this.getState = getState;
    this.cache = cache;
    this.audio = audio;
    this.callbacks = { onEncounter, onInteract, onAdvance, onReturn, onHud, onPrompt, onLoading, onObjective, onFloorReady };
    this.running = false;
    this.paused = true;
    this.active = false;
    this.lastTime = now();
    this.keys = new Set();
    this.touchSprint = false;
    this.target = null;
    this.camera = { x: 0, y: 0 };
    this.world = { w: 4096, h: 4096 };
    this.floor = null;
    this.chunks = new Map();
    this.surfaceTiles = new Map();
    this.nearEntity = null;
    this.explored = new Set();
    this.frame = 0;
    this.moving = false;
    this.dust = [];
    this.stepTimer = 0;
    this.encounterCooldown = 0;
    this.gamepadAction = false;
    this.pendingVisuals = new Set();
    this.lastPlayerImage = null;
    this.debugAllowed = typeof location !== "undefined" && ["1", "true"].includes(new URLSearchParams(location.search).get("towerDebug")) || Boolean(globalThis.__VOZ_DEV__?.accessAllowed);
    this.debugVisual = false;
    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener("keydown", (event) => {
      if (event.code === "F8" && this.debugAllowed) {
        event.preventDefault();
        this.debugVisual = !this.debugVisual;
        this.chunks.clear();
        return;
      }
      if (!this.active || this.paused) return;
      const settings = this.getState()?.settings;
      if (Object.values(settings?.keys || {}).includes(event.code) || ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "ShiftLeft", "ShiftRight"].includes(event.code)) event.preventDefault();
      this.keys.add(event.code);
      if (!event.repeat && (event.code === settings?.keys?.interact || event.code === "Space")) this.interact();
    }, { passive: false });
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
    window.addEventListener("blur", () => { this.keys.clear(); this.touchSprint = false; });
    this.canvas.addEventListener("pointerdown", (event) => {
      if (!this.active || this.paused) return;
      const rect = this.canvas.getBoundingClientRect(), sx = this.canvas.width / rect.width, sy = this.canvas.height / rect.height;
      this.setClickTarget({ x: (event.clientX - rect.left) * sx + this.camera.x, y: (event.clientY - rect.top) * sy + this.camera.y });
      this.canvas.focus();
    });
  }

  setClickTarget(dest) {
    this.following=dest.id ? dest : null;
    this.pathQueue = this.guide.route(this.position,dest);
    this.target = this.pathQueue.shift() || null;
  }

  objectiveTarget() {
    const {objective, entities} = this.floor;
    if (objective.completed) return entities.find(e => e.type === "exit" && !e.hidden);
    if (objective.id === "runes") return entities.find(e => !e.hidden && e.type === "rune" && e.index === objective.sequence[objective.progress]);
    if (objective.id === "explore") {
      if (!this.frontier || this.explored.has(key(this.frontier.cellX,this.frontier.cellY))) {
        const cell = this.guide.route(this.position, null, p => {
          const {x,y} = this.currentCell(p);
          return !this.explored.has(key(x,y));
        }).at(-1);
        if (!cell) return null;
        const {x,y} = this.currentCell(cell);
        this.frontier = {...cell,cellX:x,cellY:y};
      }
      return this.frontier;
    }
    const pending = entities.filter(e => !e.hidden && e.objective);
    if (!pending.includes(this.tracked)) {
      this.tracked = pending.sort((a,b)=>distance(this.position,a)-distance(this.position,b))[0];
    }
    return this.tracked;
  }

  objectiveText() {
    const o=this.floor.objective;
    if (o.id==="escape") {
      const seconds=Math.ceil(o.remaining ?? 45);
      return seconds>0 ? `Saída em ${seconds} s • bônus de 3 Carne da Voz` : "Bônus expirado • siga até a saída livre.";
    }
    if (o.completed) return o.id==="memory" ? "Leve a memória até a saída." : "Saída aberta • suba ao próximo andar.";
    if (o.id==="runes") return `Runas: ${o.sequence.map(i=>ROMAN[i]).join(" → ")} • Agora: ${ROMAN[o.sequence[o.progress]]}`;
    if (o.id==="explore") return `Explore o andar • ${o.progress}% de ${o.targets}%`;
    return o.label + (o.targets>1 ? ` (${o.progress}/${o.targets})` : "");
  }

  setTouchDirection(direction, active) {
    const map = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
    if (active) this.keys.add(map[direction]); else this.keys.delete(map[direction]);
  }
  setSprint(active) { this.touchSprint = Boolean(active); }
  start() {
    this.active = true;
    if (this.running) { this.paused = false; return; }
    this.running = true;
    this.paused = false;
    this.lastTime = now();
    const loop = (time) => {
      if (!this.running) return;
      const dt = Math.min(0.04, (time - this.lastTime) / 1000);
      this.lastTime = time;
      if (this.active && !this.paused) this.update(dt);
      if (this.active && this.floor && this.canvas.clientWidth) this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  stop() { this.target = null; this.pathQueue = []; this.paused = true; this.keys.clear(); this.touchSprint = false; }
  deactivate() { this.active = false; this.stop(); this.target = null; this.nearEntity = null; this.dust = []; this.canvas.style.removeProperty("transform"); }
  resume() { if (!this.floor) return; this.active = true; this.paused = false; this.lastTime = now(); this.canvas.focus(); }

  playerCandidates(state, direction) {
    const front = formSprite(state.route, state.activeForm, "front", state.visualVariant);
    const exact = formSprite(state.route, state.activeForm, direction, state.visualVariant);
    return { exact, candidates: [front, characterArt(state.route, state.visualVariant)] };
  }

  enemyCandidates(region, id, direction, boss = false) {
    const exact = mobSprite(region, id, direction, boss);
    const front = mobSprite(region, id, "front", boss);
    const peers = boss ? [region.miniboss, ...region.bosses] : region.normal;
    return { exact, candidates: [front, ...peers.filter((entry) => entry !== id).map((entry) => mobSprite(region, entry, "front", boss))] };
  }

  async enterFloor(run, { announce = true } = {}) {
    const state = this.getState();
    if (!state || !run) return;
    // Pause rendering while generating and preloading assets so chunks NEVER cache fallback bricks mid-load!
    this.active = false;
    this.stop();
    this.nearEntity = this.frontier = this.tracked = null;
    this.callbacks.onPrompt?.(null);
    this.dust = [];
    this.callbacks.onLoading?.(true, `A torre está reconstruindo o andar ${run.floor}...`, 0.03);
    const previousFloorSeed = run.floorSeed;
    const floor = generateTowerFloor({ runSeed: run.seed, floor: run.floor, difficulty: run.difficulty || 1, route: state.route, overrides: run.developerOverrides || null });
    if (previousFloorSeed === floor.floorSeed && run.currentObjective?.id === floor.objective.id) floor.objective = { ...floor.objective, ...run.currentObjective, label: floor.objective.label };
    this.floor = floor;
    this.floor.props = this.floor.props.map((prop) => normalizePropPresentation(prop));
    this.world = floor.world;
    this.pathLookup = new Set((floor.pathCells || []).map(([x, y]) => key(x, y)));
    this.bridgeLookup = new Set((floor.bridgeCells || []).map(([x, y]) => key(x, y)));
    this.chunks.clear();
    this.surfaceTiles.clear();
    this.explored = new Set(previousFloorSeed === floor.floorSeed ? (run.explored || []) : []);
    this.buildSpatialIndex();
    this.guide = new RouteGuide(this.world, CELL/4, (x,y) => this.isWalkable(x,y));
    this.prepareEntities(run);

    const pathTexture = floor.visualPlan?.palette?.path?.pathTexture || `./assets/pixel/torre_core/paths/${floor.family.folder}_path.webp`;
    const assetPaths = unique([
      ...Object.values(TOWER_CORE_SPRITES),
      pathTexture,
      ...Object.values(floor.visualPlan?.palette || {}).flatMap((entry) => [entry?.assetPath, entry?.pathTexture, ...(entry?.variants || []).map((variant) => variant.path)]),
      ...floor.props.map((entry) => entry.path),
      asset("skills/colecao_separada_sem_fundo/10_circulo_de_invocacao_de_fogo.webp"),
    ]);
    const terrainReady = this.cache.loadGroup(assetPaths, (progress) => this.callbacks.onLoading?.(true, `Enraizando ${floor.family.name}...`, 0.05 + progress * 0.9));

    const spriteLoads = [];
    for (const direction of ["front", "back", "left", "right"]) {
      const spec = this.playerCandidates(state, direction);
      spriteLoads.push(this.cache.loadFirst(spec.exact, spec.candidates));
    }
    for (const entity of floor.entities.filter((entry) => entry.type === "encounter")) {
      for (const direction of ["front", "back", "left", "right"]) {
        const spec = entity.spriteSpecs[direction];
        spriteLoads.push(this.cache.loadFirst(spec.exact, spec.candidates));
      }
    }
    await Promise.all([terrainReady, ...spriteLoads]);

    // Clear chunk/surface caches once more after all textures finish decoding
    this.chunks.clear();
    this.surfaceTiles.clear();
    const saved = previousFloorSeed === floor.floorSeed && run.playerPosition && this.isWalkable(run.playerPosition.x, run.playerPosition.y) ? run.playerPosition : floor.spawn;
    this.position = { x: saved.x, y: saved.y };
    state.position = { ...this.position };
    this.revealAround(this.position, true);
    this.updateObjectiveState(false);
    this.syncRun();
    this.camera.x = clamp(this.position.x - this.canvas.width / 2, 0, Math.max(0, this.world.w - this.canvas.width));
    this.camera.y = clamp(this.position.y - this.canvas.height / 2, 0, Math.max(0, this.world.h - this.canvas.height));
    this.cache.releaseOld(240000);
    this.loadedRun = run;
    this.active = true;
    this.start();
    this.paused = false;
    this.audio.startTowerAmbient?.(floor.familyIndex, floor.floor, floor.floor % 10 === 0);
    if (!this.audio.startTowerAmbient) this.audio.startAmbient(floor.familyIndex);
    this.callbacks.onLoading?.(false, "", 1);
    this.callbacks.onHud?.(floor);
    if (announce) this.callbacks.onFloorReady?.(floor);
    this.canvas.focus();
  }

  prepareEntities(run) {
    const cleared = new Set(run.clearedEncounters || []), opened = new Set(run.openedChests || []), altars = new Set(run.activatedAltars || []), events = new Set(run.completedEvents || []), objectives = new Set(run.activatedObjectives || []);
    for (const entity of this.floor.entities) {
      entity.hidden = entity.type === "encounter" ? cleared.has(entity.id) : entity.type === "chest" ? opened.has(entity.id) : ["rest", "event", "choice", "ambush"].includes(entity.type) ? events.has(entity.id) : ["valve", "node", "echo", "memory", "key", "rune"].includes(entity.type) ? objectives.has(entity.id) : entity.type === "living-altar" ? altars.has(entity.id) : false;
      if (entity.type === "encounter") {
        const enemyId = entity.encounter.enemyIds[0], regionIndex = entity.encounter.enemyRegions[0] ?? this.floor.familyIndex, region = REGIONS[regionIndex], boss = entity.encounter.enemyKinds?.[0] !== "normal";
        entity.enemyId = enemyId;
        entity.enemyRegion = regionIndex;
        if (typeof entity.flying !== "boolean") entity.flying = FLYING.has(enemyId);
        entity.facing = entity.facing || "front";
        entity.alerted = false;
        entity.spriteSpecs = {};
        for (const direction of ["front", "back", "left", "right"]) entity.spriteSpecs[direction] = this.enemyCandidates(region, enemyId, direction, boss);
        entity.height = Number(entity.height) || (entity.encounter.major ? 168 : entity.encounter.elite ? 132 : 100);
      }
    }
    const exit = this.floor.entities.find((entry) => entry.type === "exit");
    if (exit) exit.locked = !this.floor.objective.completed;
  }

  syncRun() {
    const state = this.getState(), run = state?.tower?.activeRun;
    if (!run || !this.floor) return;
    run.floor = this.floor.floor;
    run.floorSeed = this.floor.floorSeed;
    run.playerPosition = { ...this.position };
    run.hp = state.hp;
    run.focus = state.focus;
    run.authority = state.authority;
    run.companionHp = { eliara: state.companions.eliara.hp, dagra: state.companions.dagra.hp };
    run.currentObjective = { ...this.floor.objective };
    run.explored = [...this.explored].slice(0, 4096);
    run.mutation = this.floor.mutation.id;
    run.family = this.floor.family.id;
    run.lastSavedAt = Date.now();
  }

  currentCell(position = this.position) {
    return { x: clamp(Math.floor(position.x / CELL), 0, this.floor.size - 1), y: clamp(Math.floor(position.y / CELL), 0, this.floor.size - 1) };
  }
  gridAt(x, y) {
    const cellX = Math.floor(x / CELL), cellY = Math.floor(y / CELL);
    return this.floor?.grid?.[cellY]?.[cellX] ?? 0;
  }
  buildSpatialIndex() {
    this.propChunks = new Map();
    this.blockers = this.floor.props.filter(p=>p.collision!=="none" && p.collision!=="traversable").map(p=>propCollisionBounds(p));
    const size = TOWER_CONFIG.chunkCells * CELL;
    for (const prop of this.floor.props) {
      const collision = propCollisionBounds(prop), visual = propVisualBounds(prop);
      const left = Math.min(collision.x, visual.x), top = Math.min(collision.y, visual.y), right = Math.max(collision.x + collision.w, visual.x + visual.w), bottom = Math.max(collision.y + collision.h, visual.y + visual.h);
      const minX = Math.floor(left / size), maxX = Math.floor(right / size), minY = Math.floor(top / size), maxY = Math.floor(bottom / size);
      for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) {
        const id = `${cx}:${cy}`;
        if (!this.propChunks.has(id)) this.propChunks.set(id, []);
        this.propChunks.get(id).push(prop);
      }
    }
  }
  uniqueProps(list) {
    const found = new Map();
    for (const prop of list) if (prop && !found.has(prop.id)) found.set(prop.id, prop);
    return [...found.values()];
  }
  nearbyProps(x, y) {
    const size = TOWER_CONFIG.chunkCells * CELL, cx = Math.floor(x / size), cy = Math.floor(y / size), result = [];
    for (let yy = cy - 1; yy <= cy + 1; yy++) for (let xx = cx - 1; xx <= cx + 1; xx++) result.push(...(this.propChunks.get(`${xx}:${yy}`) || []));
    return this.uniqueProps(result);
  }
  visibleProps() {
    const size = TOWER_CONFIG.chunkCells * CELL, minX = Math.floor(this.camera.x / size) - 1, maxX = Math.floor((this.camera.x + this.canvas.width) / size) + 1, minY = Math.floor(this.camera.y / size) - 1, maxY = Math.floor((this.camera.y + this.canvas.height) / size) + 1, result = [];
    for (let cy = minY; cy <= maxY; cy++) for (let cx = minX; cx <= maxX; cx++) result.push(...(this.propChunks.get(`${cx}:${cy}`) || []).slice(0, TOWER_CONFIG.maxVisiblePropsPerChunk));
    return this.uniqueProps(result);
  }
  isWalkable(x, y, radius = 19, ignoreProps = false, forEnemy = false) {
    const dev = globalThis.__VOZ_DEV__;
    if (dev?.enabled && ((forEnemy && dev.flags?.enemyCollision === false) || (!forEnemy && dev.flags?.playerCollision === false))) return true;
    if (!this.floor || x < radius || y < radius || x > this.world.w - radius || y > this.world.h - radius) return false;
    for (const [dx, dy] of [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius], [radius * 0.7, radius * 0.7], [-radius * 0.7, radius * 0.7], [radius * 0.7, -radius * 0.7], [-radius * 0.7, -radius * 0.7]]) {
      if (this.gridAt(x + dx, y + dy) !== 1) return false;
    }
    if (ignoreProps) return true;
    if (dev?.enabled) return !this.nearbyProps(x, y).some(prop => propBlocksPoint(prop, x, y, radius));
    return !this.blockers.some(b=>x+radius>b.x && x-radius<b.x+b.w && y+radius>b.y && y-radius<b.y+b.h);
  }
  invalidateVisualCaches() { this.chunks.clear(); this.surfaceTiles.clear(); }

  update(dt) {
    const state = this.getState();
    if (!state || !this.floor) return;
    const keys = state.settings.keys;
    let dx = 0, dy = 0;
    if (this.keys.has(keys.left) || this.keys.has("ArrowLeft")) dx -= 1;
    if (this.keys.has(keys.right) || this.keys.has("ArrowRight")) dx += 1;
    if (this.keys.has(keys.up) || this.keys.has("ArrowUp")) dy -= 1;
    if (this.keys.has(keys.down) || this.keys.has("ArrowDown")) dy += 1;
    const pad = navigator.getGamepads?.()[0];
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.18) dx += pad.axes[0];
      if (Math.abs(pad.axes[1]) > 0.18) dy += pad.axes[1];
      if (pad.buttons[0]?.pressed && !this.gamepadAction) { this.gamepadAction = true; this.interact(); }
      if (!pad.buttons[0]?.pressed) this.gamepadAction = false;
    }
    if (!dx && !dy && this.target) {
      const vx = this.target.x - this.position.x, vy = this.target.y - this.position.y;
      if (Math.hypot(vx, vy) < 1) this.target = this.pathQueue?.shift() || null;
      else { dx = vx; dy = vy; }
    } else if (dx || dy) {
      this.target = null; this.pathQueue=[];
    }
    this.moving = Boolean(dx || dy);
    if (this.moving) {
      const length = Math.hypot(dx, dy) || 1;
      dx /= length; dy /= length;
      const sprint = this.touchSprint || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight") || Boolean(pad?.buttons?.[1]?.pressed);
      const run = state.tower.activeRun;
      const moveUpgrade = (run.upgrades || []).filter((id) => id === "velocidade").length * 0.1;
      const travel = Math.min((sprint ? 345 : 220) * (1 + moveUpgrade) * dt, this.target ? length : Infinity);
      const steps = Math.max(1, Math.ceil(travel / 8));
      let movedDist = 0;
      for (let step = 0; step < steps; step++) {
        const amount = travel / steps, nx = this.position.x + dx * amount, ny = this.position.y + dy * amount;
        if (this.isWalkable(nx, ny)) { this.position = { x: nx, y: ny }; movedDist += amount; }
        else if (this.isWalkable(nx, this.position.y)) { this.position.x = nx; movedDist += Math.abs(dx * amount); }
        else if (this.isWalkable(this.position.x, ny)) { this.position.y = ny; movedDist += Math.abs(dy * amount); }
      }
      if (movedDist < .01 && this.target) { this.target = null; this.pathQueue = []; }
      if (movedDist > 0 && this.floor.objective.id === "escape") this.floor.objective.started=true;
      if (Math.abs(dx) > Math.abs(dy)) state.facing = dx < 0 ? "left" : "right";
      else state.facing = dy < 0 ? "back" : "front";
      this.frame += dt * (sprint ? 12.5 : 8.5);
      this.stepTimer -= dt;
      if (movedDist > 0.5 && this.stepTimer <= 0 && !state.settings.reducedMotion) {
        this.stepTimer = sprint ? 0.14 : 0.24;
        this.dust.push({ x: this.position.x + (Math.random() - 0.5) * 14, y: this.position.y + 2, vx: -dx * 16 + (Math.random() - 0.5) * 10, vy: -dy * 10 - 6, life: 0.42, maxLife: 0.42, size: sprint ? 3.5 : 2.5 });
        if (this.dust.length > 26) this.dust.shift();
      }
      state.position = { ...this.position };
      run.playerPosition = { ...this.position };
      this.revealAround(this.position);
    }
    for (let i = this.dust.length - 1; i >= 0; i--) {
      const p = this.dust[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) this.dust.splice(i, 1);
    }

    const maxX = Math.max(0, this.world.w - this.canvas.width), maxY = Math.max(0, this.world.h - this.canvas.height);
    const targetX = clamp(this.position.x - this.canvas.width / 2, 0, maxX), targetY = clamp(this.position.y - this.canvas.height / 2, 0, maxY);
    this.camera.x += (targetX - this.camera.x) * Math.min(1, dt * 6.5);
    this.camera.y += (targetY - this.camera.y) * Math.min(1, dt * 6.5);
    this.encounterCooldown = Math.max(0, this.encounterCooldown - dt);
    const objective=this.floor.objective;
    if (objective.id==="escape" && objective.started) {
      objective.remaining=Math.max(0,(objective.remaining ?? 45)-dt);
      state.tower.activeRun.currentObjective={...objective};
    }
    this.updateEnemies(dt);
    if(this.paused) return;
    const near = this.floor.entities.filter((entry) => !entry.hidden && entry.type !== "encounter" && distance(this.position, entry) < 120).sort((a, b) => distance(this.position, a) - distance(this.position, b))[0]
      || this.floor.entities.filter((entry) => !entry.hidden && entry.type === "encounter" && distance(this.position, entry) < 104).sort((a, b) => distance(this.position, a) - distance(this.position, b))[0]
      || null;
    if (near && this.following === near && distance(this.position,near)<92) { this.target=null; this.pathQueue=[]; this.following=null; }
    if (near?.id !== this.nearEntity?.id) {
      this.nearEntity = near;
      this.callbacks.onPrompt?.(near);
    }
    const pulseDanger = this.floor.entities.some((entry) => !entry.hidden && ((entry.type === "exit" && !entry.locked) || entry.encounter?.elite) && distance(this.position, entry) < 430);
    if (!state.settings.reducedMotion && pulseDanger) {
      const pulse = Math.sin(now() / 118) * 0.35;
      this.canvas.style.transform = `translate(${pulse.toFixed(2)}px,${(-pulse * 0.5).toFixed(2)}px)`;
    } else {
      this.canvas.style.removeProperty("transform");
    }
    this.callbacks.onHud?.(this.floor);
  }

  updateEnemies(dt) {
    if (globalThis.__VOZ_DEV__?.enabled && globalThis.__VOZ_DEV__.flags?.enemyAI === false) return;
    for (const entity of this.floor.entities.filter((entry) => entry.type === "encounter" && !entry.hidden)) {
      const toPlayer = distance(entity, this.position), toSpawn = Math.hypot(entity.x - entity.spawnX, entity.y - entity.spawnY);
      let vx = 0, vy = 0, speed = 0;
      const aggro = Number(entity.aggroRadius) || 290, returnRadius = Number(entity.returnRadius) || 430, patrolRadius = Number(entity.patrolRadius) || 26, moveSpeed = Number(entity.movementSpeed) || (entity.encounter.elite ? 74 : 64);
      if (toPlayer < aggro && toSpawn < returnRadius) {
        vx = this.position.x - entity.x; vy = this.position.y - entity.y; speed = moveSpeed;
        entity.alerted = true;
      } else {
        entity.alerted = false;
        if (toSpawn > patrolRadius) { vx = entity.spawnX - entity.x; vy = entity.spawnY - entity.y; speed = Math.max(28, moveSpeed * 0.68); }
        else if (entity.patrol) { const phase = now() / 1800 + (entity.cellX * 13 + entity.cellY * 7); vx = Math.cos(phase); vy = Math.sin(phase * 0.73); speed = Math.max(14, moveSpeed * 0.32); }
      }
      const length = Math.hypot(vx, vy) || 1;
      if (speed) {
        vx /= length; vy /= length;
        const nx = entity.x + vx * speed * dt, ny = entity.y + vy * speed * dt;
        const overlaps = (tx, ty) => this.floor.entities.some((other) => other !== entity && other.type === "encounter" && !other.hidden && Math.hypot(tx - other.x, ty - other.y) < 30);
        if (!overlaps(nx, ny) && this.isWalkable(nx, ny, 14, entity.flying, true)) { entity.x = nx; entity.y = ny; }
        else if (!overlaps(nx, entity.y) && this.isWalkable(nx, entity.y, 14, entity.flying, true)) { entity.x = nx; }
        else if (!overlaps(entity.x, ny) && this.isWalkable(entity.x, ny, 14, entity.flying, true)) { entity.y = ny; }
        if (Math.abs(vx) > Math.abs(vy)) entity.facing = vx < 0 ? "left" : "right";
        else entity.facing = vy < 0 ? "back" : "front";
      }
      if (toPlayer < 47 && !this.encounterCooldown) {
        this.encounterCooldown = 1;
        this.beginEncounter(entity);
        return;
      }
    }
  }

  revealAround(position, force = false) {
    const state = this.getState(), center = this.currentCell(position), bonus = Number(state.tower.permanentUpgrades?.mapa || 0), radius = 5 + bonus;
    let changed = false;
    for (let y = center.y - radius; y <= center.y + radius; y++) {
      for (let x = center.x - radius; x <= center.x + radius; x++) {
        if (this.floor.grid[y]?.[x] === 1 && Math.hypot(x - center.x, y - center.y) <= radius + 0.35 && !this.explored.has(key(x, y))) {
          this.explored.add(key(x, y));
          changed = true;
        }
      }
    }
    if (changed || force) {
      const run = state.tower.activeRun;
      run.explored = [...this.explored].slice(0, 4096);
      if (this.floor.objective.id === "explore") {
        const walkable = this.floor.grid.reduce((sum, row) => sum + row.filter((cell) => cell === 1).length, 0);
        const progress = Math.min(100, Math.floor(this.explored.size / Math.max(1, walkable) * 100));
        this.floor.objective.progress = progress;
        run.currentObjective={...this.floor.objective};
        if (progress >= this.floor.objective.targets) this.completeObjective();
      }
    }
  }

  beginEncounter(entity) {
    if (this.paused || entity.hidden || (globalThis.__VOZ_DEV__?.enabled && globalThis.__VOZ_DEV__.flags?.encounterTriggers === false)) return;
    this.syncRun();
    this.stop();
    this.nearEntity=null;
    this.callbacks.onPrompt?.(null);
    this.audio.towerPulse?.(entity.encounter.elite);
    this.callbacks.onEncounter?.(entity, {
      ...entity.encounter, floor: this.floor.floor, mutation: this.floor.mutation, family: this.floor.family, hybrid: this.floor.hybrid, background: asset(REGIONS[this.floor.familyIndex].battle), difficultyScale: this.floor.difficultyScale,
    });
  }

  interact() {
    if (this.paused || !this.nearEntity) return;
    const entity = this.nearEntity;
    if (entity.hidden) {
      this.nearEntity = null;
      this.callbacks.onPrompt?.(null);
      return;
    }
    this.audio.confirm();
    if (entity.type === "encounter") return this.beginEncounter(entity);
    if (entity.type === "exit") {
      if (entity.locked) return this.callbacks.onInteract?.({ ...entity, type: "locked-exit" }, this.floor);
      this.syncRun();
      this.paused = true;
      return this.callbacks.onAdvance?.(this.floor);
    }
    if (entity.type === "entrance") {
      this.syncRun();
      this.paused = true;
      return this.callbacks.onReturn?.(this.floor);
    }
    if (entity.hidden) return;
    if (entity.type==="choice") {
      this.stop();
      return this.callbacks.onInteract?.(entity,this.floor);
    }
    if (this.floor.objective.id==="disable" && entity.type==="valve") {
      this.stop();
      return this.callbacks.onInteract?.({...entity,type:"pressure",source:entity},this.floor);
    }
    this.collect(entity);
  }

  collect(entity) {
    if(entity.hidden) return;
    const run = this.getState().tower.activeRun;
    if (entity.type === "chest") run.openedChests.push(entity.id);
    else if (entity.type === "living-altar") { run.activatedAltars.push(entity.id); if (entity.objective) this.advanceObjective(entity); }
    else if (["rest", "event"].includes(entity.type)) { run.completedEvents.push(entity.id); if (entity.objective) this.advanceObjective(entity); }
    else if (["valve", "node", "echo", "memory", "key", "rune"].includes(entity.type)) { run.activatedObjectives.push(entity.id);
      if (this.advanceObjective(entity) === false) return; }
    if (entity.type !== "ambush") entity.hidden = true;
    this.nearEntity=null;
    this.callbacks.onPrompt?.(null);
    this.syncRun();
    this.callbacks.onInteract?.(entity, this.floor);
  }

  advanceObjective(entity) {
    const objective = this.floor.objective;
    if (objective.completed) return;
    if (objective.id === "runes") {
      const expected = objective.sequence[objective.progress] ?? 0;
      if (entity.index !== expected) {
        objective.progress = 0;
        this.getState().tower.activeRun.activatedObjectives = [];
        this.floor.entities.filter((entry) => entry.type === "rune").forEach((entry) => entry.hidden = false);
        this.syncRun();
        this.callbacks.onObjective?.({ reset: true, objective, entity });
        return false;
      }
    }
    objective.progress = Math.min(objective.targets, objective.progress + 1);
    if (objective.progress >= objective.targets) this.completeObjective();
    else this.callbacks.onObjective?.({ objective, entity });
  }

  updateObjectiveState(notify = true) {
    const exit = this.floor.entities.find((entry) => entry.type === "exit");
    if (exit) exit.locked = !this.floor.objective.completed;
    if (exit && exit===this.nearEntity) this.callbacks.onPrompt?.(exit);
    if (notify) this.callbacks.onObjective?.({ objective: this.floor.objective, completed: this.floor.objective.completed });
  }
  completeObjective() {
    if (this.floor.objective.completed) return;
    this.floor.objective.completed = true;
    this.syncRun();
    this.updateObjectiveState(true);
    this.audio.reward?.();
  }

  markEncounterCleared(id) {
    const run = this.getState().tower.activeRun;
    if (!run.clearedEncounters.includes(id)) run.clearedEncounters.push(id);
    const entity = this.floor.entities.find((entry) => entry.id === id);
    if (entity) entity.hidden = true;
    if (this.nearEntity?.id === id) {
      this.nearEntity = null;
      this.callbacks.onPrompt?.(null);
    }
    if (entity?.objective) {
      this.floor.objective.progress = Math.min(this.floor.objective.targets, this.floor.objective.progress + 1);
      if (this.floor.objective.progress >= this.floor.objective.targets) this.completeObjective();
    }
    this.encounterCooldown = 1.2;
    this.syncRun();
  }

  chunkVisible(cx, cy, margin = 1) {
    const size = TOWER_CONFIG.chunkCells * CELL, x = cx * size, y = cy * size;
    return x + size >= this.camera.x - margin * size && y + size >= this.camera.y - margin * size && x <= this.camera.x + this.canvas.width + margin * size && y <= this.camera.y + this.canvas.height + margin * size;
  }
  getChunk(cx, cy) {
    const id = `${cx}:${cy}`;
    if (this.chunks.has(id)) {
      const chunk = this.chunks.get(id);
      this.chunks.delete(id);
      this.chunks.set(id, chunk);
      return chunk;
    }
    const chunk = this.renderChunk(cx, cy);
    if (!chunk._incomplete) {
      this.chunks.set(id, chunk);
      while (this.chunks.size > 32) {
        const oldest = this.chunks.keys().next().value;
        this.chunks.delete(oldest);
      }
    }
    return chunk;
  }

  visualCell(x, y) { return this.floor?.visualPlan?.cells?.[y]?.[x] || null; }

  surfaceSpec(cell) {
    const palette = this.floor.visualPlan.palette;
    if (cell.collision === 2) return cell.zone === "secondary" ? palette.hazardSecondary : palette.hazardPrimary;
    return cell.zone === "secondary" ? palette.secondary : palette.dominant;
  }

  surfaceTile(spec) {
    const id = `${spec.key}|${spec.assetPath || "procedural"}|${spec.color}`;
    if (this.surfaceTiles.has(id)) return this.surfaceTiles.get(id);
    const image = this.cache.get(spec.assetPath);
    const isSeamless = Boolean(image && image.naturalWidth >= 200 && Math.abs(image.naturalWidth - image.naturalHeight) <= 8);
    const unit = isSeamless ? 256 : 128;
    const tile = document.createElement("canvas");
    tile.width = unit;
    tile.height = unit;
    const ctx = tile.getContext("2d");
    ctx.fillStyle = spec.color;
    ctx.fillRect(0, 0, unit, unit);
    if (image && isSeamless) {
      // Our newly authored 256x256 seamless biome ground & hazard tiles draw directly at full clarity
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 0, 0, unit, unit);
      ctx.fillStyle = spec.color;
      ctx.globalAlpha = 0.06;
      ctx.fillRect(0, 0, unit, unit);
      ctx.globalAlpha = 1;
    } else if (image) {
      ctx.imageSmoothingEnabled = false;
      const bounds = this.cache.getBounds(image), inset = clamp(spec.textureInset || 0.18, 0.12, 0.28);
      const trim = Math.max(4, Math.floor(Math.min(bounds.w, bounds.h) * inset));
      const availableW = Math.max(1, bounds.w - trim * 2), availableH = Math.max(1, bounds.h - trim * 2);
      const sourceSize = Math.max(1, Math.min(availableW, availableH));
      const sx = Math.round(bounds.x + trim + (availableW - sourceSize) / 2), sy = Math.round(bounds.y + trim + (availableH - sourceSize) / 2);
      ctx.drawImage(image, sx, sy, sourceSize, sourceSize, 0, 0, unit, unit);
      ctx.fillStyle = spec.color;
      ctx.globalAlpha = 0.12;
      ctx.fillRect(0, 0, unit, unit);
      ctx.globalAlpha = 1;
    } else {
      // Rich procedural dark-fantasy stone flagstone fallback if texture not yet cached
      ctx.fillStyle = spec.color;
      ctx.fillRect(0, 0, unit, unit);
      const brickH = 32, brickW = 48;
      ctx.strokeStyle = "rgba(0,0,0,0.34)";
      ctx.lineWidth = 2;
      for (let row = 0; row < unit / brickH; row++) {
        const y = row * brickH, offset = (row % 2) * (brickW / 2);
        for (let x = -brickW; x < unit + brickW; x += brickW) {
          const n = visualNoise(this.floor.floorSeed, x, y, 7) % 10;
          ctx.fillStyle = n < 3 ? "rgba(255,255,255,0.035)" : n > 7 ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0)";
          ctx.fillRect(x + offset + 1, y + 1, brickW - 2, brickH - 2);
          ctx.strokeRect(x + offset, y, brickW, brickH);
        }
      }
      tile._fallback = true;
      if (spec.assetPath) this.cache.load(spec.assetPath);
      return tile;
    }
    this.surfaceTiles.set(id, tile);
    return tile;
  }

  fillSurfaceBucket(ctx, spec, points, worldX, worldY) {
    if (!points.length) return;
    const tile = this.surfaceTile(spec);
    if (tile._fallback) ctx._incomplete = true;
    const pattern = ctx.createPattern(tile, "repeat");
    ctx.save();
    ctx.translate(-worldX, -worldY);
    ctx.fillStyle = pattern || spec.color;
    ctx.beginPath();
    for (const point of points) ctx.rect(point.x * CELL, point.y * CELL, CELL, CELL);
    ctx.fill();
    ctx.restore();
  }

  drawTerrainDetails(ctx, cx, cy, size) {
    const worldX = cx * size, worldY = cy * size, startX = Math.floor(worldX / 24) * 24, startY = Math.floor(worldY / 24) * 24;
    for (let wy = startY; wy < worldY + size; wy += 24) {
      for (let wx = startX; wx < worldX + size; wx += 24) {
        const gx = Math.floor(wx / CELL), gy = Math.floor(wy / CELL), cell = this.visualCell(gx, gy);
        if (!cell) continue;
        const noise = visualNoise(this.floor.floorSeed, Math.floor(wx / 24), Math.floor(wy / 24), cell.visualVariationIndex);
        if (noise % 19 > 1) continue;
        const spec = this.surfaceSpec(cell);
        ctx.fillStyle = spec.detailColor;
        ctx.globalAlpha = cell.collision === 2 ? 0.2 : 0.1;
        ctx.beginPath();
        ctx.arc(Math.round(wx - worldX) + (noise % 11), Math.round(wy - worldY) + ((noise >>> 4) % 11), 1.5 + (noise % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  pathTilePattern(ctx, worldX, worldY) {
    const palette = this.floor.visualPlan.palette.path;
    const texPath = palette.pathTexture || `./assets/pixel/torre_core/paths/${this.floor.family.folder}_path.webp`;
    const image = this.cache.get(texPath);
    if (!image) return null;
    const keyId = `path-tile|${texPath}`;
    if (!this.surfaceTiles.has(keyId)) {
      const tile = document.createElement("canvas");
      tile.width = 128; tile.height = 128;
      const tctx = tile.getContext("2d");
      tctx.imageSmoothingEnabled = true;
      tctx.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 0, 0, 128, 128);
      this.surfaceTiles.set(keyId, tile);
    }
    const pattern = ctx.createPattern(this.surfaceTiles.get(keyId), "repeat");
    if (pattern?.setTransform && typeof DOMMatrix !== "undefined") {
      pattern.setTransform(new DOMMatrix().translate(-worldX, -worldY));
    }
    return pattern;
  }

  tracePathStroke(ctx, x, y, mask, halfCell) {
    const cx = x + halfCell, cy = y + halfCell;
    if (mask === 0) {
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 0.1, cy);
      return;
    }
    if (mask & 1) { ctx.moveTo(cx, cy); ctx.lineTo(cx, y); }
    if (mask & 2) { ctx.moveTo(cx, cy); ctx.lineTo(x + CELL, cy); }
    if (mask & 4) { ctx.moveTo(cx, cy); ctx.lineTo(cx, y + CELL); }
    if (mask & 8) { ctx.moveTo(cx, cy); ctx.lineTo(x, cy); }
  }

  drawPathLayer(ctx, cx, cy) {
    const cells = TOWER_CONFIG.chunkCells, palette = this.floor.visualPlan.palette.path;
    const worldX = cx * cells * CELL, worldY = cy * cells * CELL, halfCell = CELL / 2;

    // Collect non-bridge organic paths first so rounded caps & joins merge seamlessly with zero box outlines!
    const roadCells = [];
    const bridgeCells = [];
    for (let ly = 0; ly < cells; ly++) {
      for (let lx = 0; lx < cells; lx++) {
        const gx = cx * cells + lx, gy = cy * cells + ly, cell = this.visualCell(gx, gy);
        if (!cell || cell.pathRole === "none") continue;
        if (cell.bridge) bridgeCells.push({ lx, ly, gx, gy, cell });
        else roadCells.push({ lx, ly, gx, gy, cell });
      }
    }

    if (roadCells.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      // Soft dark recessed soil/shadow edge under the road
      ctx.beginPath();
      for (const item of roadCells) this.tracePathStroke(ctx, item.lx * CELL, item.ly * CELL, item.cell.pathMask, halfCell);
      ctx.strokeStyle = "rgba(5, 3, 10, 0.56)";
      ctx.lineWidth = 34;
      ctx.stroke();

      // Textured flagstone/cobblestone road interior (blended softly into terrain)
      const pattern = this.pathTilePattern(ctx, worldX, worldY);
      ctx.strokeStyle = pattern || palette.color;
      ctx.lineWidth = 26;
      ctx.globalAlpha = 0.88;
      ctx.stroke();

      // Subtle worn center highlight stones
      ctx.strokeStyle = palette.highlightColor;
      ctx.lineWidth = 14;
      ctx.globalAlpha = 0.11;
      ctx.stroke();
      ctx.restore();

      // Small organic curb pebbles along road edges
      for (const item of roadCells) {
        const n = visualNoise(this.floor.floorSeed, item.gx, item.gy, 37);
        if (n % 3 === 0) {
          ctx.fillStyle = palette.highlightColor;
          ctx.globalAlpha = 0.22;
          ctx.fillRect(item.lx * CELL + halfCell - 6 + (n % 12), item.ly * CELL + halfCell - 5 + ((n >>> 4) % 10), 4, 3);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Timber bridges over water/lava/chasm
    for (const item of bridgeCells) {
      const x = item.lx * CELL, y = item.ly * CELL, mask = item.cell.pathMask;
      const horizontal = Boolean(mask & (2 | 8)) && !Boolean(mask & (1 | 4));
      ctx.save();
      // Drop shadow onto water/chasm below bridge
      ctx.fillStyle = "rgba(0,0,0,0.52)";
      if (horizontal) ctx.fillRect(x, y + halfCell - 15, CELL, 36);
      else ctx.fillRect(x + halfCell - 15, y, 36, CELL);
      // Dark timber frame
      ctx.fillStyle = "#3a2518";
      if (horizontal) ctx.fillRect(x, y + halfCell - 17, CELL, 34);
      else ctx.fillRect(x + halfCell - 17, y, 34, CELL);
      // Weathered wood planks
      ctx.fillStyle = "#6e4b2f";
      if (horizontal) {
        for (let px = x + 2; px < x + CELL - 1; px += 9) {
          ctx.fillRect(px, y + halfCell - 13, 7, 26);
          ctx.fillStyle = "#8a623e";
          ctx.fillRect(px + 1, y + halfCell - 12, 5, 3);
          ctx.fillStyle = "#6e4b2f";
        }
        // Timber side rails
        ctx.fillStyle = "#4d3320";
        ctx.fillRect(x, y + halfCell - 16, CELL, 3);
        ctx.fillRect(x, y + halfCell + 13, CELL, 3);
      } else {
        for (let py = y + 2; py < y + CELL - 1; py += 9) {
          ctx.fillRect(x + halfCell - 13, py, 26, 7);
          ctx.fillStyle = "#8a623e";
          ctx.fillRect(x + halfCell - 12, py + 1, 3, 5);
          ctx.fillStyle = "#6e4b2f";
        }
        ctx.fillStyle = "#4d3320";
        ctx.fillRect(x + halfCell - 16, y, 3, CELL);
        ctx.fillRect(x + halfCell + 13, y, 3, CELL);
      }
      ctx.restore();
    }
  }

  drawTerrainEdges(ctx, cx, cy) {
    const cells = TOWER_CONFIG.chunkCells, palette = this.floor.visualPlan.palette;
    const family = this.floor.family;
    for (let ly = 0; ly < cells; ly++) {
      for (let lx = 0; lx < cells; lx++) {
        const gx = cx * cells + lx, gy = cy * cells + ly, cell = this.visualCell(gx, gy);
        if (!cell) continue;
        const x = lx * CELL, y = ly * CELL;

        // Soft sculpted ambient-occlusion rim bordering the void (NO harsh 1px white grid lines!)
        if (cell.edgeMask) {
          const e = cell.edgeMask;
          if (e & 1) {
            const g = ctx.createLinearGradient(x, y, x, y + 14);
            g.addColorStop(0, "rgba(4, 2, 10, 0.84)");
            g.addColorStop(1, "rgba(4, 2, 10, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(x, y, CELL, 14);
            ctx.fillStyle = palette.boundary.color;
            ctx.globalAlpha = 0.85;
            ctx.fillRect(x, y, CELL, 3);
          }
          if (e & 8) {
            const g = ctx.createLinearGradient(x, y, x + 12, y);
            g.addColorStop(0, "rgba(4, 2, 10, 0.78)");
            g.addColorStop(1, "rgba(4, 2, 10, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(x, y, 12, CELL);
            ctx.fillStyle = palette.boundary.color;
            ctx.globalAlpha = 0.82;
            ctx.fillRect(x, y, 3, CELL);
          }
          if (e & 2) {
            const g = ctx.createLinearGradient(x + CELL, y, x + CELL - 12, y);
            g.addColorStop(0, "rgba(4, 2, 10, 0.78)");
            g.addColorStop(1, "rgba(4, 2, 10, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(x + CELL - 12, y, 12, CELL);
            ctx.fillStyle = palette.boundary.color;
            ctx.globalAlpha = 0.82;
            ctx.fillRect(x + CELL - 3, y, 3, CELL);
          }
          if (e & 4) {
            // Subtle warm bevel lip at bottom edge of ledge
            ctx.fillStyle = palette.boundary.color;
            ctx.globalAlpha = 0.92;
            ctx.fillRect(x, y + CELL - 4, CELL, 4);
            ctx.fillStyle = family.palette[1];
            ctx.globalAlpha = 0.25;
            ctx.fillRect(x, y + CELL - 6, CELL, 2);
          }
          ctx.globalAlpha = 1;
        }

        // Recessed hazard pit / shore rim
        if (cell.hazardEdgeMask) {
          const hm = cell.hazardEdgeMask;
          const isHazardCell = cell.collision === 2;
          ctx.fillStyle = isHazardCell ? "rgba(0, 0, 0, 0.56)" : palette.boundary.hazardColor;
          ctx.globalAlpha = isHazardCell ? 0.85 : 0.58;
          const t = isHazardCell ? 7 : 4;
          if (hm & 1) ctx.fillRect(x, y, CELL, t);
          if (hm & 2) ctx.fillRect(x + CELL - t, y, t, CELL);
          if (hm & 4) ctx.fillRect(x, y + CELL - t, CELL, t);
          if (hm & 8) ctx.fillRect(x, y, t, CELL);
          ctx.globalAlpha = 1;
        }

        // Soft organic zone transition feathering between primary & secondary floors
        if (cell.transitionMask) {
          const tm = cell.transitionMask;
          ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
          if (tm & 1) ctx.fillRect(x, y, CELL, 6);
          if (tm & 2) ctx.fillRect(x + CELL - 6, y, 6, CELL);
          if (tm & 4) ctx.fillRect(x, y + CELL - 6, CELL, 6);
          if (tm & 8) ctx.fillRect(x, y, 6, CELL);
        }
      }
    }
  }

  drawVoidCliffFaces(ctx, cx, cy) {
    // Draw sculpted 2.5D stone cliff faces in void cells directly south of walkable/hazard ledges!
    const cells = TOWER_CONFIG.chunkCells, family = this.floor.family, palette = this.floor.visualPlan.palette;
    const cliffH = 22;
    for (let ly = 0; ly < cells; ly++) {
      for (let lx = 0; lx < cells; lx++) {
        const gx = cx * cells + lx, gy = cy * cells + ly;
        if (this.floor.grid[gy]?.[gx]) continue;
        const north = this.floor.grid[gy - 1]?.[gx] || 0;
        if (!north) continue;
        const x = lx * CELL, y = ly * CELL;
        const grad = ctx.createLinearGradient(x, y, x, y + cliffH);
        grad.addColorStop(0, palette.boundary.color);
        grad.addColorStop(0.55, family.palette[2]);
        grad.addColorStop(1, palette.void.color);
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, CELL, cliffH);
        // Sculpted stone vertical cracks on cliff face
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        const n = visualNoise(this.floor.floorSeed, gx, gy, 53);
        ctx.fillRect(x + 12 + (n % 10), y + 2, 2, cliffH - 5);
        ctx.fillRect(x + 38 + ((n >>> 4) % 12), y + 3, 2, cliffH - 7);
        // Subtle glowing organic Torre vein on every few cliff faces
        if (n % 5 === 0) {
          ctx.fillStyle = palette.void.veinColor;
          ctx.globalAlpha = 0.45;
          ctx.fillRect(x + 24 + (n % 14), y + 5, 2, cliffH - 8);
          ctx.globalAlpha = 1;
        }
        // Cast soft drop shadow below cliff face into the abyss
        const sh = ctx.createLinearGradient(x, y + cliffH, x, y + cliffH + 14);
        sh.addColorStop(0, "rgba(0,0,0,0.55)");
        sh.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sh;
        ctx.fillRect(x, y + cliffH, CELL, 14);
      }
    }
  }

  renderChunk(cx, cy) {
    const cells = TOWER_CONFIG.chunkCells, size = cells * CELL, worldX = cx * size, worldY = cy * size;
    const canvas = document.createElement("canvas");
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.imageSmoothingEnabled = false;
    const plan = this.floor.visualPlan, palette = plan.palette;

    // Deep organic Torre abyss background
    ctx.fillStyle = palette.void.color;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = palette.void.veinColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.16;
    for (let y = 0; y < size; y += 64) {
      for (let x = 0; x < size; x += 64) {
        const gx = Math.floor((worldX + x) / CELL), gy = Math.floor((worldY + y) / CELL);
        if (this.floor.grid[gy]?.[gx]) continue;
        const n = visualNoise(this.floor.floorSeed, gx, gy, 11);
        if (n % 4 === 0) {
          ctx.beginPath();
          ctx.moveTo(x + (n % 24), y + 8);
          ctx.quadraticCurveTo(x + 32, y + 32 + ((n >>> 4) % 18) - 9, x + 56, y + 52);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // Fill seamless base & hazard terrain surfaces
    const buckets = new Map();
    for (let ly = 0; ly < cells; ly++) {
      for (let lx = 0; lx < cells; lx++) {
        const gx = cx * cells + lx, gy = cy * cells + ly, cell = this.visualCell(gx, gy);
        if (!cell) continue;
        const spec = this.surfaceSpec(cell);
        if (!buckets.has(spec.key)) buckets.set(spec.key, { spec, points: [] });
        buckets.get(spec.key).points.push({ x: gx, y: gy });
      }
    }
    for (const bucket of buckets.values()) this.fillSurfaceBucket(ctx, bucket.spec, bucket.points, worldX, worldY);

    this.drawTerrainDetails(ctx, cx, cy, size);
    this.drawPathLayer(ctx, cx, cy);
    this.drawTerrainEdges(ctx, cx, cy);
    this.drawVoidCliffFaces(ctx, cx, cy);
    if (ctx._incomplete) canvas._incomplete = true;
    return canvas;
  }

  draw() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = this.floor.visualPlan?.palette?.void?.color || this.floor.family.palette[2];
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const chunkSize = TOWER_CONFIG.chunkCells * CELL, max = Math.ceil(this.floor.size / TOWER_CONFIG.chunkCells);
    for (let cy = 0; cy < max; cy++) {
      for (let cx = 0; cx < max; cx++) {
        if (this.chunkVisible(cx, cy)) {
          const chunk = this.getChunk(cx, cy);
          ctx.drawImage(chunk, Math.round(cx * chunkSize - this.camera.x), Math.round(cy * chunkSize - this.camera.y));
        }
      }
    }
    // Walking dust motes on ground
    for (const p of this.dust) {
      const a = clamp(p.life / p.maxLife, 0, 1) * 0.45;
      ctx.fillStyle = `rgba(235, 224, 212, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(Math.round(p.x - this.camera.x), Math.round(p.y - this.camera.y), p.size * (0.6 + 0.4 * (p.life / p.maxLife)), 0, Math.PI * 2);
      ctx.fill();
    }

    const visible = (entry, pad = 260) => entry.x >= this.camera.x - pad && entry.y >= this.camera.y - pad && entry.x <= this.camera.x + this.canvas.width + pad && entry.y <= this.camera.y + this.canvas.height + pad;
    const actors = [
      ...this.visibleProps().filter((entry) => visible(entry)),
      ...this.floor.entities.filter((entry) => !entry.hidden && visible(entry)),
      { id: "player", type: "player", x: this.position.x, y: this.position.y },
    ].sort((a, b) => (a.path ? propSortY(a) : a.y) - (b.path ? propSortY(b) : b.y));
    for (const actor of actors) {
      if (actor.type === "player") this.drawPlayer();
      else if (actor.path) this.drawProp(actor);
      else this.drawEntity(actor);
    }
    this.drawOrganicEffects();
    this.drawObjectiveCompass();
    if (this.debugVisual) this.drawVisualDebug();
    this.drawMinimap();
  }

  drawImage(image, centerX, groundY, height, { alpha = 1, mirror = false, ctx = this.ctx } = {}) {
    if (!image) return;
    const bounds = this.cache.getBounds(image), width = height * (bounds.w / bounds.h), x = centerX - width / 2, y = groundY - height;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = alpha;
    if (mirror) { ctx.translate(centerX * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(image, bounds.x, bounds.y, bounds.w, bounds.h, x, y, width, height);
    ctx.restore();
    return { width, height };
  }

  drawProp(prop) {
    const image = this.cache.get(prop.path);
    if (!image) return;
    const shadow = propShadowSpec(prop);
    if (shadow.opacity > 0 && shadow.width > 0 && shadow.height > 0) {
      this.ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.45, shadow.opacity + 0.08)})`;
      this.ctx.beginPath();
      this.ctx.ellipse(Math.round(shadow.x - this.camera.x), Math.round(shadow.y - this.camera.y), Math.max(4, shadow.width / 2), Math.max(2, shadow.height / 2), 0, 0, Math.PI * 2);
      this.ctx.fill();
    }
    const box = propVisualBounds(prop), bounds = prop.sourceBounds;
    const anchorX = Math.round(prop.x + prop.anchorOffsetX - this.camera.x), anchorY = Math.round(prop.y + prop.anchorOffsetY - this.camera.y);
    this.ctx.save();
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";
    this.ctx.globalAlpha = prop.alpha ?? 1;
    this.ctx.translate(anchorX, anchorY);
    if (prop.rotation && prop.canRotate !== false) this.ctx.rotate(Number(prop.rotation) * Math.PI / 180);
    if (prop.mirror && prop.canMirror !== false) this.ctx.scale(-1, 1);
    this.ctx.drawImage(image, bounds[0], bounds[1], bounds[2], bounds[3], Math.round(box.x - this.camera.x - anchorX), Math.round(box.y - this.camera.y - anchorY), Math.round(box.w), Math.round(box.h));
    this.ctx.restore();
  }

  drawPillLabel(text, x, y, borderColor = "rgba(215,185,111,0.55)", textColor = "#f8ecd2") {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = "700 10px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const padX = 8, tw = ctx.measureText(text).width, w = tw + padX * 2, h = 18;
    if (x<0 || x>this.canvas.width || y<0 || y>this.canvas.height) { ctx.restore(); return; }
    x=clamp(x,w/2+3,this.canvas.width-w/2-3);
    y=clamp(y,h/2+3,this.canvas.height-h/2-3);
    const rx = Math.round(x - w / 2), ry = Math.round(y - h / 2);
    ctx.fillStyle = "rgba(8, 4, 14, 0.84)";
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rx, ry, w, h, 4) : ctx.rect(rx, ry, w, h);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  resolveVisual(spec) {
    let image = this.cache.get(spec.exact);
    if (image) return image;
    for (const candidate of spec.candidates || []) {
      image = this.cache.get(candidate);
      if (image) break;
    }
    if (!this.pendingVisuals.has(spec.exact)) {
      this.pendingVisuals.add(spec.exact);
      this.cache.loadFirst(spec.exact, spec.candidates).finally(() => this.pendingVisuals.delete(spec.exact));
    }
    return image || null;
  }

  drawPlayer() {
    const state = this.getState(), spec = this.playerCandidates(state, state.facing), resolved = this.cache.aliases.get(spec.exact) || spec.exact;
    const loadedImage = this.resolveVisual(spec), image = loadedImage||this.lastPlayerImage;
    const x = Math.round(this.position.x - this.camera.x), ground = Math.round(this.position.y - this.camera.y);
    const derived = resolved === characterArt(state.route, state.visualVariant);
    if (loadedImage) this.lastPlayerImage = loadedImage;
    const bob = this.moving && !state.settings.reducedMotion ? -Math.abs(Math.sin(this.frame)) * 3.2 : Math.sin(now() / 560) * 0.8;
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.54)";
    this.ctx.beginPath();
    this.ctx.ellipse(x, ground + 4, 21, 6.5, 0, 0, Math.PI * 2);
    this.ctx.fill();
    // Subtle ground aura ring under player feet
    this.ctx.strokeStyle = ROUTES[state.route].color;
    this.ctx.globalAlpha = 0.34;
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.ellipse(x, ground + 4, 25 + Math.sin(now() / 280) * 1.4, 8, 0, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.globalAlpha = 1;
    this.drawImage(image, x, ground + bob, 82, { mirror: derived && state.facing === "left" });
  }

  drawObjectiveCompass() {
    const goal = this.objectiveTarget();
    if (!goal || goal===this.nearEntity) return;
    drawGuideArrow(this.ctx, this.camera, this.position, this.following===goal && this.target ? this.target : this.guide.direction(this.position,goal),
      this.floor.objective.completed ? "#ffe38e" : "#ff90ad");
  }

  drawEntity(entity) {
    const x = Math.round(entity.x - this.camera.x), ground = Math.round(entity.y - this.camera.y), ctx = this.ctx, t = now(), pulse = Math.sin(t / 360 + entity.x * 0.01);
    const isNear = this.nearEntity?.id === entity.id;

    if (entity.type === "encounter") {
      const spec = entity.spriteSpecs[entity.facing] || entity.spriteSpecs.front, image = this.resolveVisual(spec);
      const bob = entity.flying ? pulse * 3.5 : Math.sin(t / 460 + entity.cellX) * 1.2;
      ctx.fillStyle = entity.encounter.elite ? "rgba(155, 22, 65, 0.5)" : "rgba(0, 0, 0, 0.48)";
      ctx.beginPath();
      ctx.ellipse(x, ground + 4, entity.encounter.elite ? 34 : 24, entity.encounter.elite ? 9 : 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (entity.encounter.elite) {
        ctx.strokeStyle = entity.encounter.major ? "#ffcf78" : "#ff4f85";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.58 + pulse * 0.14;
        ctx.beginPath();
        ctx.ellipse(x, ground + 4, 38 + pulse * 2.5, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      this.drawImage(image, x, ground + bob, entity.height);
      if (entity.alerted) {
        ctx.fillStyle = "#ff4567";
        ctx.font = "900 15px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("!", x, ground - entity.height - 10 + pulse * 2);
      }
      if (isNear || entity.encounter.elite || entity.objective) {
        const tag = entity.encounter.major ? `★ ${entity.encounter.title}` : entity.encounter.elite ? `◆ ${entity.encounter.title}` : entity.label;
        this.drawPillLabel(tag.toUpperCase(), x, ground + 18, entity.encounter.major ? "#ffd479" : "#e34a78", entity.encounter.major ? "#fff0c4" : "#ffdbe6");
      }
      return;
    }

    if (entity.type === "entrance" || entity.type === "exit") {
      const spritePath = entity.type === "entrance" ? TOWER_CORE_SPRITES.entrance : entity.locked ? TOWER_CORE_SPRITES.exitLocked : TOWER_CORE_SPRITES.exitOpen;
      const image = this.cache.get(spritePath);
      if (!image && spritePath) this.cache.load(spritePath);
      const glowColor = entity.type === "entrance" ? "rgba(210, 48, 108, 0.34)" : entity.locked ? "rgba(145, 42, 72, 0.22)" : "rgba(255, 208, 108, 0.42)";
      // Ground aura shadow & glow
      ctx.save();
      const aura = ctx.createRadialGradient(x, ground - 26, 8, x, ground - 26, 78 + pulse * 5);
      aura.addColorStop(0, glowColor);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, ground - 26, 78 + pulse * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
      ctx.beginPath();
      ctx.ellipse(x, ground + 4, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (image) {
        this.drawImage(image, x, ground + 6, entity.type === "exit" ? 132 : 124);
      }
      // Subtle floating sparks when exit is unlocked or at entrance
      if (entity.type === "entrance" || !entity.locked) {
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const phase = ((t / 1400) + i * 0.17) % 1;
          const sx = x + Math.sin(t / 450 + i * 1.9) * 28;
          const sy = ground - 16 - phase * 94;
          ctx.fillStyle = entity.type === "exit" ? "#ffe9a3" : "#ff6ea2";
          ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.78;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      const label = entity.type === "exit" ? (entity.locked ? "SAÍDA SELADA" : "PRÓXIMO ANDAR") : "ENTRADA DA INCURSÃO";
      const border = entity.type === "exit" ? (entity.locked ? "rgba(180,90,115,0.6)" : "rgba(255,216,115,0.88)") : "rgba(220,76,126,0.75)";
      if (!isNear) this.drawPillLabel(label, x, ground + 22, border, entity.type === "exit" && !entity.locked ? "#fff2bf" : "#f6e7ce");
      return;
    }

    // All other interactive Torre objects: chest, rest, living-altar, node, valve, rune, echo, memory, key, event, choice
    const corePath = TOWER_CORE_SPRITES[entity.type] || TOWER_CORE_SPRITES.echo;
    const image = this.cache.get(corePath);
    const heights = { chest: 64, rest: 86, "living-altar": 92, node: 98, valve: 84, rune: 90, echo: 88, memory: 88, key: 88, event: 88, choice: 88 };
    const h = heights[entity.type] || 82;
    const floatY = ["node", "echo", "memory", "key"].includes(entity.type) ? pulse * 3 : 0;

    ctx.save();
    // Soft ambient beacon ring
    const ringColor = entity.objective ? "#ffe79b" : entity.type === "rest" ? "#84f0a8" : entity.type === "chest" ? "#66e8ff" : "#e85d8e";
    const glow = ctx.createRadialGradient(x, ground - h * 0.35, 6, x, ground - h * 0.35, 52 + pulse * 4);
    glow.addColorStop(0, entity.objective ? "rgba(255, 224, 130, 0.28)" : entity.type === "rest" ? "rgba(110, 240, 155, 0.26)" : "rgba(230, 82, 135, 0.24)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, ground - h * 0.35, 52 + pulse * 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.beginPath();
    ctx.ellipse(x, ground + 4, Math.max(22, h * 0.34), 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = isNear ? 0.85 : 0.42;
    ctx.beginPath();
    ctx.ellipse(x, ground + 4, Math.max(26, h * 0.38) + pulse * 2, 9.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (image) this.drawImage(image, x, ground + 2 + floatY, h);

    if (isNear) return; // The action prompt already identifies this object.
    if (entity.type === "rune" && Number.isInteger(entity.index)) {
      this.drawPillLabel(`RUNA ${ROMAN[entity.index] || entity.index + 1}`, x, ground - h - 10, "#d7a8ff", "#f6e6ff");
    } else if (entity.objective) {
      this.drawPillLabel(entity.label.toUpperCase(), x, ground + 20, ringColor, "#fff2da");
    }
  }

  drawOrganicEffects() {
    const ctx = this.ctx, time = now() / 1000, reduced = this.getState().settings.reducedMotion;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const particleCount = Math.min(TOWER_CONFIG.maxParticles, 22 + this.floor.familyIndex * 2);
    for (let i = 0; i < particleCount; i++) {
      const drift = reduced ? 0 : time * (10 + this.floor.familyIndex * 1.2);
      const x = (this.floor.floorSeed + i * 137 + drift * (i % 3 + 0.8)) % (this.canvas.width + 50) - 25;
      const y = (this.floor.floorSeed + i * 83 + (reduced ? 0 : Math.sin(time * 0.55 + i) * 26)) % this.canvas.height;
      const r = 1.2 + (i % 4) * 0.55;
      ctx.fillStyle = this.floor.familyIndex === 0 ? "rgba(180,238,255,0.22)" : this.floor.familyIndex === 1 ? "rgba(165,248,162,0.22)" : this.floor.familyIndex === 2 ? "rgba(255,132,62,0.24)" : this.floor.familyIndex === 7 ? "rgba(128,221,255,0.24)" : this.floor.familyIndex === 8 ? "rgba(205,112,245,0.2)" : "rgba(238,145,175,0.16)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    const gradient = ctx.createRadialGradient(this.canvas.width / 2, this.canvas.height / 2, 160, this.canvas.width / 2, this.canvas.height / 2, Math.max(this.canvas.width, this.canvas.height) * 0.74);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(7,2,11,0.52)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = `rgba(120,10,45,${0.015 + (Math.sin(time * (reduced ? 0 : 0.72)) + 1) * 0.01})`;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
  }

  drawVisualDebug() {
    const ctx = this.ctx, startX = clamp(Math.floor(this.camera.x / CELL), 0, this.floor.size - 1), endX = clamp(Math.ceil((this.camera.x + this.canvas.width) / CELL), 0, this.floor.size - 1), startY = clamp(Math.floor(this.camera.y / CELL), 0, this.floor.size - 1), endY = clamp(Math.ceil((this.camera.y + this.canvas.height) / CELL), 0, this.floor.size - 1);
    ctx.save();
    ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.font = "7px ui-monospace, monospace"; ctx.lineWidth = 1;
    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        const sx = Math.round(x * CELL - this.camera.x), sy = Math.round(y * CELL - this.camera.y), cell = this.visualCell(x, y), collision = this.floor.grid[y]?.[x] || 0;
        ctx.strokeStyle = collision === 0 ? "rgba(255,255,255,.13)" : collision === 2 ? "rgba(255,76,99,.72)" : "rgba(91,224,255,.46)";
        ctx.strokeRect(sx + 0.5, sy + 0.5, CELL - 1, CELL - 1);
        if (!cell) continue;
        ctx.fillStyle = "rgba(3,3,8,.78)"; ctx.fillRect(sx + 2, sy + 2, CELL - 4, 29);
        ctx.fillStyle = "#ffffff"; ctx.fillText(`${x},${y} C${cell.collision} ${cell.roomId || "COR"}`, sx + 4, sy + 4);
        ctx.fillStyle = "#8fe6ff"; ctx.fillText(`${cell.zone} ${cell.patchId.replace("patch-", "P")}`, sx + 4, sy + 12);
        ctx.fillStyle = "#ffd48a"; ctx.fillText(`N${cell.neighborMask.toString(16)} E${cell.edgeMask.toString(16)} H${cell.hazardEdgeMask.toString(16)} P${cell.pathMask.toString(16)}`, sx + 4, sy + 20);
        ctx.fillStyle = "#f4a8cf"; ctx.fillText((cell.pathAssetId || cell.assetName || cell.terrainFamily).slice(0, 12), sx + 4, sy + 51);
      }
    }
    const chunkSize = TOWER_CONFIG.chunkCells * CELL;
    ctx.strokeStyle = "#ff3b91"; ctx.lineWidth = 2;
    for (let x = Math.ceil(this.camera.x / chunkSize) * chunkSize; x < this.camera.x + this.canvas.width; x += chunkSize) { ctx.beginPath(); ctx.moveTo(Math.round(x - this.camera.x), 0); ctx.lineTo(Math.round(x - this.camera.x), this.canvas.height); ctx.stroke(); }
    for (let y = Math.ceil(this.camera.y / chunkSize) * chunkSize; y < this.camera.y + this.canvas.height; y += chunkSize) { ctx.beginPath(); ctx.moveTo(0, Math.round(y - this.camera.y)); ctx.lineTo(this.canvas.width, Math.round(y - this.camera.y)); ctx.stroke(); }
    for (const prop of this.visibleProps()) {
      const collision = propCollisionBounds(prop), shadow = propShadowSpec(prop), anchorX = prop.x - this.camera.x, anchorY = prop.y - this.camera.y;
      ctx.strokeStyle = "#ff5578"; ctx.strokeRect(collision.x - this.camera.x, collision.y - this.camera.y, collision.w, collision.h);
      ctx.strokeStyle = "#ffe06e"; ctx.beginPath(); ctx.ellipse(shadow.x - this.camera.x, shadow.y - this.camera.y, shadow.width / 2, shadow.height / 2, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#68efff"; ctx.fillRect(anchorX - 2, anchorY - 2, 5, 5);
    }
    ctx.fillStyle = "rgba(3,3,8,.88)"; ctx.fillRect(8, 8, 250, 30);
    ctx.fillStyle = "#fff"; ctx.font = "10px ui-monospace, monospace";
    ctx.fillText(`FLOOR SEED ${this.floor.floorSeed} · ${this.floor.grammar.id}`, 14, 14);
    ctx.fillText(`${this.floor.family.id}${this.floor.hybrid ? ` + ${this.floor.hybrid.id}` : ""}`, 14, 27);
    ctx.restore();
  }

  drawMinimap() {
    const ctx = this.mctx, w = this.minimap.width, h = this.minimap.height, size = this.floor.size, scale = Math.min(w / size, h / size), ox = (w - size * scale) / 2, oy = (h - size * scale) / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#040208";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!this.explored.has(key(x, y))) continue;
        const cell = this.floor.grid[y][x];
        const isPath = this.pathLookup?.has(key(x, y));
        ctx.fillStyle = isPath ? this.floor.family.palette[0] : cell === 1 ? this.floor.family.palette[1] : cell === 2 ? "#8c1d3d" : "#120a17";
        ctx.globalAlpha = isPath ? 0.55 : cell === 1 ? 0.72 : 0.48;
        ctx.fillRect(ox + x * scale, oy + y * scale, Math.max(1, scale + 0.35), Math.max(1, scale + 0.35));
      }
    }
    ctx.globalAlpha = 1;
    for (const entity of this.floor.entities) {
      if (entity.hidden) continue;
      const seen = this.explored.has(key(entity.cellX, entity.cellY));
      if (!seen && !(entity.type === "exit" && this.floor.objective.completed) && !entity.objective) continue;
      const colors = { entrance: "#d56790", exit: entity.locked ? "#8e6d7e" : "#ffe59b", encounter: entity.encounter?.elite ? "#ff8c5b" : "#ff456d", chest: "#5fe6ff", rest: "#71e39a", event: "#c693ff", "living-altar": "#ffd06a", valve: "#f2c35e", node: "#ff4b74", echo: "#e7e7ff", memory: "#70dcff", key: "#ffe873", rune: "#b889ff" };
      const mx = ox + (entity.x / CELL) * scale, my = oy + (entity.y / CELL) * scale;
      ctx.fillStyle = colors[entity.type] || "#efb5c8";
      ctx.beginPath();
      if (["entrance", "exit"].includes(entity.type)) {
        ctx.moveTo(mx, my - 3.5); ctx.lineTo(mx + 3.5, my); ctx.lineTo(mx, my + 3.5); ctx.lineTo(mx - 3.5, my); ctx.closePath();
      } else {
        ctx.arc(mx, my, entity.type === "encounter" ? 2.7 : entity.objective ? 2.8 : 2, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    const goal=this.objectiveTarget();
    if(goal) {
      ctx.strokeStyle="#fff3a2"; ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(ox+goal.x/CELL*scale,oy+goal.y/CELL*scale,5,0,Math.PI*2);ctx.stroke();
    }
    const px = ox + (this.position.x / CELL) * scale, py = oy + (this.position.y / CELL) * scale;
    ctx.fillStyle = ROUTES[this.getState().route].color;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.78)";
    ctx.lineWidth = 1;
    ctx.strokeRect(ox + (this.camera.x / CELL) * scale, oy + (this.camera.y / CELL) * scale, (this.canvas.width / CELL) * scale, (this.canvas.height / CELL) * scale);
    ctx.strokeStyle = "rgba(255,255,255,.28)";
    ctx.strokeRect(ox + 0.5, oy + 0.5, size * scale - 1, size * scale - 1);
  }
}
