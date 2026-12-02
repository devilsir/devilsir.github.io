import { COLOR_PALETTES, createSceneId } from "./presets.js";
const CUSTOM_PRESETS_STORAGE_KEY = "sumimotion.customPresets.v2";
function extractPresetParametersFromScene(scene) {
  return {
    duration: scene.duration,
    palette: scene.palette,
    transition: scene.transition,
    camera: { ...scene.camera },
    effects: { ...scene.effects },
    text: {
      ...scene.text,
      dialogue: scene.text.dialogue ? scene.text.dialogue.map((line) => ({ ...line })) : void 0
    },
    layers: scene.layers.map((l) => ({ ...l }))
  };
}
function createCustomPresetFromScene(scene, meta) {
  const cleanName = meta.name.trim() || scene.name || "Preset Personalizado";
  const cleanCategory = meta.category?.trim() || "Template do Usu\xE1rio";
  const cleanSummary = meta.summary?.trim() || `Configura\xE7\xE3o personalizada (${scene.duration.toFixed(1)}s \xB7 ${scene.layers.length} planos).`;
  const cleanTags = (meta.tags ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 6);
  return {
    id: createSceneId("user-preset"),
    schemaVersion: 2,
    name: cleanName,
    category: cleanCategory,
    summary: cleanSummary,
    tags: cleanTags,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    sourcePresetId: scene.presetId,
    parameters: extractPresetParametersFromScene(scene)
  };
}
function materializeSceneFromCustomPreset(record, preserveSceneId) {
  return {
    id: preserveSceneId ?? createSceneId("scene"),
    name: record.name,
    presetId: record.id,
    duration: record.parameters.duration,
    palette: record.parameters.palette,
    transition: record.parameters.transition,
    camera: { ...record.parameters.camera },
    effects: { ...record.parameters.effects },
    text: {
      ...record.parameters.text,
      dialogue: record.parameters.text.dialogue ? record.parameters.text.dialogue.map((line) => ({ ...line })) : void 0
    },
    layers: record.parameters.layers.map((layer) => ({
      ...layer,
      id: createSceneId("layer")
    }))
  };
}
function toPresetDefinition(record) {
  return {
    id: record.id,
    name: record.name,
    category: record.category,
    summary: record.summary,
    createScene: () => materializeSceneFromCustomPreset(record)
  };
}
function serializePresetConfig(record) {
  const payload = {
    format: "sumimotion-preset",
    schemaVersion: 2,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    preset: record
  };
  return JSON.stringify(payload, null, 2);
}
function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function parsePresetConfigJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "O arquivo n\xE3o cont\xE9m JSON v\xE1lido." };
  }
  if (!isObject(parsed)) {
    return { ok: false, error: "Estrutura de configura\xE7\xE3o inv\xE1lida." };
  }
  const candidate = parsed.format === "sumimotion-preset" && isObject(parsed.preset) ? parsed.preset : parsed;
  if (!isObject(candidate.parameters)) {
    return {
      ok: false,
      error: 'O arquivo JSON n\xE3o possui o bloco obrigat\xF3rio "parameters".'
    };
  }
  const params = candidate.parameters;
  if (!isObject(params.camera) || !isObject(params.effects) || !isObject(params.text) || !Array.isArray(params.layers) || params.layers.length === 0) {
    return {
      ok: false,
      error: "Par\xE2metros de anima\xE7\xE3o incompletos (camera, effects, text ou layers)."
    };
  }
  const paletteId = typeof params.palette === "string" && params.palette in COLOR_PALETTES ? params.palette : "parchment-gold";
  const duration = typeof params.duration === "number" && Number.isFinite(params.duration) ? Math.min(18, Math.max(2, params.duration)) : 7;
  const record = {
    id: typeof candidate.id === "string" && candidate.id.trim() ? candidate.id : createSceneId("user-preset"),
    schemaVersion: 2,
    name: typeof candidate.name === "string" && candidate.name.trim() ? candidate.name.trim() : "Preset Importado",
    category: typeof candidate.category === "string" && candidate.category.trim() ? candidate.category.trim() : "Template Importado",
    summary: typeof candidate.summary === "string" && candidate.summary.trim() ? candidate.summary.trim() : "Template carregado via arquivo JSON.",
    tags: Array.isArray(candidate.tags) ? candidate.tags.filter((t) => typeof t === "string").slice(0, 6) : [],
    createdAt: typeof candidate.createdAt === "string" ? candidate.createdAt : (/* @__PURE__ */ new Date()).toISOString(),
    sourcePresetId: typeof candidate.sourcePresetId === "string" ? candidate.sourcePresetId : "custom",
    parameters: {
      duration,
      palette: paletteId,
      transition: params.transition === "ink-bleed" || params.transition === "brush-wipe" || params.transition === "lacquer-fade" || params.transition === "white-water-flash" || params.transition === "watercolor-bloom" || params.transition === "ink-ribbon-sweep" || params.transition === "cut" ? params.transition : "ink-bleed",
      camera: {
        preset: typeof params.camera.preset === "string" ? params.camera.preset : "push-in",
        intensity: typeof params.camera.intensity === "number" ? Math.min(1, Math.max(0, params.camera.intensity)) : 0.6,
        speed: typeof params.camera.speed === "number" ? Math.min(2.5, Math.max(0.25, params.camera.speed)) : 1
      },
      effects: {
        windRibbons: Number(params.effects.windRibbons) || 0,
        shaTendrils: Number(params.effects.shaTendrils) || 0,
        stormRain: Number(params.effects.stormRain) || 0,
        lightning: Boolean(params.effects.lightning),
        spiralClouds: Number(params.effects.spiralClouds) || 0,
        sunbeams: Number(params.effects.sunbeams) || 0,
        particles: Number(params.effects.particles) || 0,
        particleKind: params.effects.particleKind === "leaves" || params.effects.particleKind === "ink-drops" || params.effects.particleKind === "gold-dust" || params.effects.particleKind === "snow" ? params.effects.particleKind : "leaves",
        waterRipples: Number(params.effects.waterRipples) || 0,
        parchmentGrain: typeof params.effects.parchmentGrain === "number" ? params.effects.parchmentGrain : 0.6,
        inkVignette: typeof params.effects.inkVignette === "number" ? params.effects.inkVignette : 0.45,
        brushBorder: Boolean(params.effects.brushBorder),
        stagedDraw: Boolean(params.effects.stagedDraw),
        stagedDrawDuration: typeof params.effects.stagedDrawDuration === "number" && Number.isFinite(params.effects.stagedDrawDuration) ? Math.min(8, Math.max(1.2, params.effects.stagedDrawDuration)) : 3.2,
        paintStyle: params.effects.paintStyle === "sumi-watercolor" || params.effects.paintStyle === "ink-sketch-only" || params.effects.paintStyle === "gold-leaf-scroll" || params.effects.paintStyle === "fel-splatter" || params.effects.paintStyle === "high-contrast-sumi" ? params.effects.paintStyle : "sumi-watercolor",
        colorBloom: typeof params.effects.colorBloom === "number" && Number.isFinite(params.effects.colorBloom) ? Math.min(1, Math.max(0, params.effects.colorBloom)) : 0,
        inkSplatter: typeof params.effects.inkSplatter === "number" && Number.isFinite(params.effects.inkSplatter) ? Math.min(1, Math.max(0, params.effects.inkSplatter)) : 0,
        goldenRibbon: typeof params.effects.goldenRibbon === "number" && Number.isFinite(params.effects.goldenRibbon) ? Math.min(1, Math.max(0, params.effects.goldenRibbon)) : 0,
        felMeteors: typeof params.effects.felMeteors === "number" && Number.isFinite(params.effects.felMeteors) ? Math.min(1, Math.max(0, params.effects.felMeteors)) : 0,
        cherryPetals: typeof params.effects.cherryPetals === "number" && Number.isFinite(params.effects.cherryPetals) ? Math.min(1, Math.max(0, params.effects.cherryPetals)) : 0,
        inkCrackShockwave: typeof params.effects.inkCrackShockwave === "number" && Number.isFinite(params.effects.inkCrackShockwave) ? Math.min(1, Math.max(0, params.effects.inkCrackShockwave)) : 0,
        amberRain: typeof params.effects.amberRain === "number" && Number.isFinite(params.effects.amberRain) ? Math.min(1, Math.max(0, params.effects.amberRain)) : 0,
        fearThorns: typeof params.effects.fearThorns === "number" && Number.isFinite(params.effects.fearThorns) ? Math.min(1, Math.max(0, params.effects.fearThorns)) : 0,
        angerFlames: typeof params.effects.angerFlames === "number" && Number.isFinite(params.effects.angerFlames) ? Math.min(1, Math.max(0, params.effects.angerFlames)) : 0,
        sacredMist: typeof params.effects.sacredMist === "number" && Number.isFinite(params.effects.sacredMist) ? Math.min(1, Math.max(0, params.effects.sacredMist)) : 0
      },
      text: {
        enabled: Boolean(params.text.enabled),
        style: params.text.style === "title-card" || params.text.style === "cinematic-lower" || params.text.style === "subtitle-only" ? params.text.style : "subtitle-only",
        chapterLabel: typeof params.text.chapterLabel === "string" ? params.text.chapterLabel : "",
        title: typeof params.text.title === "string" ? params.text.title : "",
        subtitle: typeof params.text.subtitle === "string" ? params.text.subtitle : "",
        dialogue: Array.isArray(params.text.dialogue) ? params.text.dialogue.filter(isObject).map((line) => ({
          speaker: typeof line.speaker === "string" ? line.speaker : void 0,
          text: typeof line.text === "string" ? line.text : ""
        })).filter((line) => line.text.trim().length > 0) : void 0,
        showSeal: Boolean(params.text.showSeal)
      },
      layers: params.layers.map((rawLayer, index) => {
        const l = isObject(rawLayer) ? rawLayer : {};
        return {
          id: typeof l.id === "string" ? l.id : createSceneId(`layer-${index}`),
          name: typeof l.name === "string" ? l.name : `Camada ${index + 1}`,
          kind: typeof l.kind === "string" ? l.kind : "sky-wash",
          visible: l.visible !== false,
          depth: typeof l.depth === "number" ? l.depth : 0.5,
          opacity: typeof l.opacity === "number" ? l.opacity : 1,
          x: typeof l.x === "number" ? l.x : 0,
          y: typeof l.y === "number" ? l.y : 0,
          scale: typeof l.scale === "number" ? l.scale : 1,
          animation: typeof l.animation === "string" ? l.animation : "none",
          blendMode: l.blendMode === "multiply" || l.blendMode === "screen" || l.blendMode === "source-over" ? l.blendMode : void 0,
          customImageUrl: typeof l.customImageUrl === "string" ? l.customImageUrl : void 0
        };
      })
    }
  };
  return { ok: true, preset: record };
}
function loadStoredCustomPresets() {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = [];
    for (const item of parsed) {
      const check = parsePresetConfigJson(JSON.stringify(item));
      if (check.ok) valid.push(check.preset);
    }
    return valid;
  } catch {
    return [];
  }
}
function saveStoredCustomPresets(records) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(records));
  } catch {
  }
}
export {
  CUSTOM_PRESETS_STORAGE_KEY,
  createCustomPresetFromScene,
  extractPresetParametersFromScene,
  loadStoredCustomPresets,
  materializeSceneFromCustomPreset,
  parsePresetConfigJson,
  saveStoredCustomPresets,
  serializePresetConfig,
  toPresetDefinition
};
