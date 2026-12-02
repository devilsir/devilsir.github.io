import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { memo, useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  Download,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Plus,
  Trash2,
  Upload
} from "lucide-react";
import { FX_LIBRARY_ITEMS } from "../engine/fxLibrary.js";
import { LAYER_ANIMATIONS, SCENE_PRESETS } from "../engine/presets.js";
import { materializeSceneFromCustomPreset, toPresetDefinition } from "../engine/presetStore.js";
import { FxPreviewCard } from "./FxPreviewCard.js";
import { SceneThumbnail } from "./SceneThumbnail.js";
const FX_CATEGORIES = [
  { id: "all", label: "Todos" },
  { id: "vfx", label: "Efeitos" },
  { id: "transition", label: "Transi\xE7\xF5es" },
  { id: "camera", label: "C\xE2mera" },
  { id: "grade", label: "Paleta" }
];
function isFxCurrentlyActive(scene, item) {
  if (item.category === "transition" && item.transitionType) {
    return scene.transition === item.transitionType;
  }
  const fx = scene.effects;
  switch (item.id) {
    case "fx-staged-draw":
      return Boolean(fx.stagedDraw);
    case "fx-color-bloom":
      return (fx.colorBloom ?? 0) > 0.05;
    case "fx-ink-splatter":
      return (fx.inkSplatter ?? 0) > 0.05;
    case "fx-golden-ribbon":
      return (fx.goldenRibbon ?? 0) > 0.05;
    case "fx-fel-meteors":
      return (fx.felMeteors ?? 0) > 0.05;
    case "fx-cherry-petals":
      return (fx.cherryPetals ?? 0) > 0.05;
    case "fx-ink-crack-shockwave":
      return (fx.inkCrackShockwave ?? 0) > 0.05;
    case "fx-four-winds":
      return fx.windRibbons > 0.5 && fx.particleKind === "leaves";
    case "fx-sha-corruption":
      return fx.shaTendrils > 0.4;
    case "fx-amber-rain":
      return (fx.amberRain ?? 0) > 0.05;
    case "fx-fear-thorns":
      return (fx.fearThorns ?? 0) > 0.05;
    case "fx-anger-flames":
      return (fx.angerFlames ?? 0) > 0.05;
    case "fx-sacred-mist":
      return (fx.sacredMist ?? 0) > 0.05;
    case "fx-monsoon-lightning":
      return fx.stormRain > 0.4 && fx.lightning;
    case "fx-celestial-rays":
      return fx.sunbeams > 0.45;
    case "fx-brush-frame":
      return Boolean(fx.brushBorder);
    case "fx-swamp-ripples":
      return fx.waterRipples > 0.25;
    case "grade-jade":
      return scene.palette === "jade-serpent";
    case "grade-krasarang":
      return scene.palette === "krasarang-swamp";
    case "grade-townlong-amber":
      return scene.palette === "townlong-amber";
    case "grade-kunlai-frost":
      return scene.palette === "kunlai-frost";
    case "grade-pandaria-dawn":
      return scene.palette === "pandaria-dawn";
    case "style-ink-sketch":
      return fx.paintStyle === "ink-sketch-only";
    case "style-gold-leaf":
      return fx.paintStyle === "gold-leaf-scroll";
    case "style-fel-splatter":
      return fx.paintStyle === "fel-splatter";
    case "style-high-contrast-sumi":
      return fx.paintStyle === "high-contrast-sumi";
    case "cam-epic-push":
      return scene.camera.preset === "push-in";
    case "cam-scroll-pan":
      return scene.camera.preset === "pan-scroll";
    case "cam-thunder-shock":
      return scene.camera.preset === "impact-shake";
    default:
      return false;
  }
}
const LeftDock = memo(function LeftDock2({
  activeScene,
  nextScene,
  customPresets,
  pinnedFx,
  onApplyPreset,
  onAddPresetScene,
  onLoadChapterStoryboard,
  onOpenSavePreset,
  onExportCustomPresetJson,
  onImportPresetJsonFile,
  onDeleteCustomPreset,
  onHoverFxStart,
  onHoverFxEnd,
  onTogglePinFx,
  onApplyFx,
  onUpdateLayer,
  onAddCustomImage,
  onRemoveLayer
}) {
  const [tab, setTab] = useState("presets");
  const [chapterFilter, setChapterFilter] = useState("all");
  const [fxCategory, setFxCategory] = useState("all");
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const uploadInputRef = useRef(null);
  const importPresetInputRef = useRef(null);
  const presetPreviews = useMemo(
    () => SCENE_PRESETS.map((preset) => ({
      preset,
      previewScene: preset.createScene()
    })),
    []
  );
  const preludeCount = useMemo(
    () => SCENE_PRESETS.filter((p) => p.chapter === "prelude").length,
    []
  );
  const part1Count = useMemo(
    () => SCENE_PRESETS.filter((p) => p.chapter === "part-1").length,
    []
  );
  const part2Count = useMemo(
    () => SCENE_PRESETS.filter((p) => p.chapter === "part-2").length,
    []
  );
  const part3Count = useMemo(
    () => SCENE_PRESETS.filter((p) => p.chapter === "part-3").length,
    []
  );
  const part4Count = useMemo(
    () => SCENE_PRESETS.filter((p) => p.chapter === "part-4").length,
    []
  );
  const part5Count = useMemo(
    () => SCENE_PRESETS.filter((p) => p.chapter === "part-5").length,
    []
  );
  const filteredPresetPreviews = useMemo(
    () => chapterFilter === "all" ? presetPreviews : presetPreviews.filter(({ preset }) => preset.chapter === chapterFilter),
    [chapterFilter, presetPreviews]
  );
  const customPresetPreviews = useMemo(
    () => customPresets.map((record) => ({
      record,
      presetDef: toPresetDefinition(record),
      previewScene: materializeSceneFromCustomPreset(record)
    })),
    [customPresets]
  );
  const filteredFxItems = useMemo(
    () => fxCategory === "all" ? FX_LIBRARY_ITEMS : FX_LIBRARY_ITEMS.filter((item) => item.category === fxCategory),
    [fxCategory]
  );
  const selectedLayer = activeScene.layers.find((l) => l.id === selectedLayerId) ?? activeScene.layers[activeScene.layers.length - 1] ?? null;
  const handleImageUpload = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const cleanName = file.name.replace(/\.[^/.]+$/, "").slice(0, 26);
        onAddCustomImage(cleanName || "Arte Importada", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };
  return /* @__PURE__ */ jsxs(
    "aside",
    {
      "aria-label": "Biblioteca de presets, efeitos visuais e camadas",
      className: "w-full lg:w-[296px] shrink-0 bg-[#181614] border-b lg:border-b-0 lg:border-r border-[#2A2622] flex flex-col min-h-0",
      children: [
        /* @__PURE__ */ jsx("div", { className: "p-2.5 border-b border-[#2A2622]", children: /* @__PURE__ */ jsxs(
          "div",
          {
            role: "tablist",
            "aria-label": "Se\xE7\xF5es da biblioteca",
            className: "grid grid-cols-3 gap-1 p-1 bg-[#121110] rounded-md border border-[#26221E]",
            children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": tab === "presets",
                  onClick: () => setTab("presets"),
                  className: `px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${tab === "presets" ? "bg-[#26221E] text-[#F5EFE2]" : "text-[#9E9485] hover:text-[#ECE5D8]"}`,
                  children: "Presets"
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": tab === "fx",
                  onClick: () => setTab("fx"),
                  className: `px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${tab === "fx" ? "bg-[#26221E] text-[#F5EFE2]" : "text-[#9E9485] hover:text-[#ECE5D8]"}`,
                  children: "Biblioteca FX"
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  role: "tab",
                  "aria-selected": tab === "layers",
                  onClick: () => setTab("layers"),
                  className: `px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${tab === "layers" ? "bg-[#26221E] text-[#F5EFE2]" : "text-[#9E9485] hover:text-[#ECE5D8]"}`,
                  children: [
                    "Camadas (",
                    activeScene.layers.length,
                    ")"
                  ]
                }
              )
            ]
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 overflow-y-auto p-3 space-y-3", children: [
          tab === "presets" && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-1.5", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: onOpenSavePreset,
                  className: "inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold text-[#FAF6EE] bg-[#29231E] hover:bg-[#352D26] border border-[#443A31] rounded-md transition-colors whitespace-nowrap cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsx(BookmarkPlus, { className: "w-3.5 h-3.5 text-[#D3B266]", "aria-hidden": "true" }),
                    "Salvar Preset"
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => importPresetInputRef.current?.click(),
                  className: "inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1F1C19] hover:bg-[#2A2521] border border-[#322D28] rounded-md transition-colors whitespace-nowrap cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsx(Upload, { className: "w-3.5 h-3.5 text-[#B89B62]", "aria-hidden": "true" }),
                    "Importar JSON"
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref: importPresetInputRef,
                  type: "file",
                  accept: ".json,application/json",
                  "aria-label": "Importar arquivo JSON de template ou preset",
                  className: "hidden",
                  onChange: (e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportPresetJsonFile(file);
                    e.target.value = "";
                  }
                }
              )
            ] }),
            customPresetPreviews.length > 0 && /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 pt-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
                /* @__PURE__ */ jsxs("span", { className: "text-[11px] font-semibold text-[#D3B266]", children: [
                  "Meus Templates (",
                  customPresetPreviews.length,
                  ")"
                ] }),
                /* @__PURE__ */ jsx("span", { className: "text-[10px] text-[#847A6C]", children: "Salvos em JSON" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "space-y-2.5", children: customPresetPreviews.map(({ record, presetDef, previewScene }) => {
                const isActive = activeScene.presetId === record.id;
                return /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: `rounded-lg border transition-colors overflow-hidden ${isActive ? "border-[#C84332] bg-[#221D1A]" : "border-[#332D26] bg-[#1D1A17] hover:border-[#4A4138]"}`,
                    children: [
                      /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => onApplyPreset(presetDef),
                          className: "w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332]",
                          "aria-label": `Aplicar template salvo ${record.name}`,
                          children: [
                            /* @__PURE__ */ jsx("div", { className: "p-2 pb-0", children: /* @__PURE__ */ jsx(SceneThumbnail, { scene: previewScene, sampleTime: 2.3 }) }),
                            /* @__PURE__ */ jsxs("div", { className: "px-2.5 pt-2 pb-1.5", children: [
                              /* @__PURE__ */ jsx("div", { className: "text-[11px] text-[#D3B266] mb-0.5 truncate", children: record.category }),
                              /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-[#F3ECE0] truncate", children: record.name }),
                              /* @__PURE__ */ jsx("p", { className: "text-[11px] text-[#9E9485] leading-snug mt-0.5 line-clamp-2", children: record.summary })
                            ] })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxs("div", { className: "px-2.5 pb-2 pt-1 flex items-center justify-between border-t border-[#28241F]", children: [
                        /* @__PURE__ */ jsxs("span", { className: "text-[11px] text-[#847A6C] tabular-nums", children: [
                          previewScene.duration.toFixed(1),
                          "s \xB7 ",
                          previewScene.layers.length,
                          " planos"
                        ] }),
                        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-0.5", children: [
                          /* @__PURE__ */ jsx(
                            "button",
                            {
                              type: "button",
                              onClick: () => onExportCustomPresetJson(record),
                              "aria-label": `Baixar JSON do template ${record.name}`,
                              title: "Baixar .sumipreset.json",
                              className: "p-1 text-[#A69C8D] hover:text-[#FAF6EE] hover:bg-[#2B2723] rounded transition-colors cursor-pointer",
                              children: /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                            }
                          ),
                          /* @__PURE__ */ jsx(
                            "button",
                            {
                              type: "button",
                              onClick: () => onDeleteCustomPreset(record.id),
                              "aria-label": `Excluir template ${record.name}`,
                              title: "Excluir template",
                              className: "p-1 text-[#8E8475] hover:text-[#E25A48] hover:bg-[#2B2723] rounded transition-colors cursor-pointer",
                              children: /* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                            }
                          ),
                          /* @__PURE__ */ jsxs(
                            "button",
                            {
                              type: "button",
                              onClick: () => onAddPresetScene(presetDef),
                              className: "inline-flex items-center gap-1 text-[11px] font-medium text-[#DFD5C3] hover:text-[#FAF6EE] px-1.5 py-1 rounded hover:bg-[#2B2723] transition-colors whitespace-nowrap cursor-pointer",
                              "aria-label": `Adicionar ${record.name} ao storyboard`,
                              children: [
                                /* @__PURE__ */ jsx(Plus, { className: "w-3 h-3", "aria-hidden": "true" }),
                                "Cena"
                              ]
                            }
                          )
                        ] })
                      ] })
                    ]
                  },
                  record.id
                );
              }) })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-2.5 pt-1", children: [
              /* @__PURE__ */ jsx("div", { className: "flex items-center justify-between gap-2", children: /* @__PURE__ */ jsxs("span", { className: "text-[11px] font-semibold text-[#A89E8E]", children: [
                "Cenas dos Cap\xEDtulos (",
                filteredPresetPreviews.length,
                ")"
              ] }) }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  role: "group",
                  "aria-label": "Filtrar cenas por cap\xEDtulo",
                  className: "flex flex-wrap gap-1 p-1 bg-[#121110] rounded-md border border-[#26221E]",
                  children: [
                    { id: "all", label: `Todos (${SCENE_PRESETS.length})` },
                    { id: "prelude", label: `Prel\xFAdio (${preludeCount})` },
                    { id: "part-1", label: `Parte I (${part1Count})` },
                    { id: "part-2", label: `Parte II (${part2Count})` },
                    { id: "part-3", label: `Parte III (${part3Count})` },
                    { id: "part-4", label: `Parte IV (${part4Count})` },
                    { id: "part-5", label: `Parte V (${part5Count})` }
                  ].map((item) => {
                    const active = chapterFilter === item.id;
                    return /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        "aria-pressed": active,
                        onClick: () => setChapterFilter(item.id),
                        className: `px-1.5 py-1 text-[10px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[#2A231E] text-[#FAF6EE] border border-[#C84332]/70" : "text-[#9E9485] hover:text-[#ECE5D8] border border-transparent"}`,
                        children: item.label
                      },
                      item.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-1", children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Carregar epis\xF3dio Prel\xFAdio",
                    onClick: () => {
                      setChapterFilter("prelude");
                      onLoadChapterStoryboard("prelude");
                    },
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1E1B18] hover:bg-[#2A241F] border border-[#322C26] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Film, { className: "w-3 h-3 text-[#6FD456]", "aria-hidden": "true" }),
                      "Prel\xFAdio"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Carregar epis\xF3dio Parte I",
                    onClick: () => {
                      setChapterFilter("part-1");
                      onLoadChapterStoryboard("part-1");
                    },
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1E1B18] hover:bg-[#2A241F] border border-[#322C26] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Film, { className: "w-3 h-3 text-[#D3B266]", "aria-hidden": "true" }),
                      "Parte I \xB7 D\xFAvida"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Carregar epis\xF3dio Parte II",
                    onClick: () => {
                      setChapterFilter("part-2");
                      onLoadChapterStoryboard("part-2");
                    },
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1E1B18] hover:bg-[#2A241F] border border-[#322C26] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Film, { className: "w-3 h-3 text-[#C84332]", "aria-hidden": "true" }),
                      "Parte II \xB7 Desespero"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Carregar epis\xF3dio Parte III",
                    onClick: () => {
                      setChapterFilter("part-3");
                      onLoadChapterStoryboard("part-3");
                    },
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1E1B18] hover:bg-[#2A241F] border border-[#322C26] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Film, { className: "w-3 h-3 text-[#E87B1E]", "aria-hidden": "true" }),
                      "Parte III \xB7 Medo"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Carregar epis\xF3dio Parte IV",
                    onClick: () => {
                      setChapterFilter("part-4");
                      onLoadChapterStoryboard("part-4");
                    },
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1E1B18] hover:bg-[#2A241F] border border-[#322C26] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Film, { className: "w-3 h-3 text-[#7ED4EC]", "aria-hidden": "true" }),
                      "Parte IV \xB7 Raiva"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    "aria-label": "Carregar epis\xF3dio Parte V",
                    onClick: () => {
                      setChapterFilter("part-5");
                      onLoadChapterStoryboard("part-5");
                    },
                    className: "inline-flex items-center justify-center gap-1 px-1.5 py-1.5 text-[10px] font-medium text-[#E4DCCD] hover:text-[#FAF6EE] bg-[#1E1B18] hover:bg-[#2A241F] border border-[#322C26] rounded transition-colors whitespace-nowrap cursor-pointer",
                    children: [
                      /* @__PURE__ */ jsx(Film, { className: "w-3 h-3 text-[#F2D27A]", "aria-hidden": "true" }),
                      "Parte V \xB7 A Cis\xE3o"
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsx("div", { className: "space-y-2.5", children: filteredPresetPreviews.map(({ preset, previewScene }) => {
                const isActive = activeScene.presetId === preset.id;
                return /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: `rounded-lg border transition-colors overflow-hidden ${isActive ? "border-[#C84332] bg-[#201D1A]" : "border-[#2A2622] bg-[#1C1917] hover:border-[#423B34]"}`,
                    children: [
                      /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => onApplyPreset(preset),
                          className: "w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332]",
                          "aria-label": `Aplicar preset ${preset.name}`,
                          children: [
                            /* @__PURE__ */ jsx("div", { className: "p-2 pb-0", children: /* @__PURE__ */ jsx(
                              SceneThumbnail,
                              {
                                scene: previewScene,
                                sampleTime: preset.id === "prelude-opening" || preset.id === "chapter-opening" || preset.id === "chapter-opening-part2" || preset.id === "part3-opening" || preset.id === "part4-opening" || preset.id === "part5-opening" ? 2.1 : 2.6
                              }
                            ) }),
                            /* @__PURE__ */ jsxs("div", { className: "px-2.5 pt-2 pb-1.5", children: [
                              /* @__PURE__ */ jsx("div", { className: "text-[11px] text-[#B89B62] mb-0.5", children: preset.category }),
                              /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-[#F3ECE0] truncate", children: preset.name }),
                              /* @__PURE__ */ jsx("p", { className: "text-[11px] text-[#9E9485] leading-snug mt-0.5 line-clamp-2", children: preset.summary })
                            ] })
                          ]
                        }
                      ),
                      /* @__PURE__ */ jsxs("div", { className: "px-2.5 pb-2 pt-1 flex items-center justify-between border-t border-[#26221E]", children: [
                        /* @__PURE__ */ jsxs("span", { className: "text-[11px] text-[#847A6C] tabular-nums", children: [
                          previewScene.duration.toFixed(1),
                          "s \xB7",
                          " ",
                          previewScene.text.dialogue && previewScene.text.dialogue.length > 0 ? `${previewScene.text.dialogue.length} ${previewScene.text.dialogue.length === 1 ? "fala" : "falas"}` : `${previewScene.layers.length} planos`
                        ] }),
                        /* @__PURE__ */ jsxs(
                          "button",
                          {
                            type: "button",
                            onClick: () => onAddPresetScene(preset),
                            className: "inline-flex items-center gap-1 text-[11px] font-medium text-[#DFD5C3] hover:text-[#FAF6EE] px-2 py-1 rounded hover:bg-[#2B2723] transition-colors whitespace-nowrap cursor-pointer",
                            "aria-label": `Adicionar ${preset.name} ao storyboard`,
                            children: [
                              /* @__PURE__ */ jsx(Plus, { className: "w-3 h-3", "aria-hidden": "true" }),
                              "Adicionar"
                            ]
                          }
                        )
                      ] })
                    ]
                  },
                  preset.id
                );
              }) })
            ] })
          ] }),
          tab === "fx" && /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
            /* @__PURE__ */ jsxs("p", { className: "text-[11px] text-[#9E9485] leading-relaxed", children: [
              "Passe o mouse ou clique em ",
              /* @__PURE__ */ jsx("strong", { className: "text-[#E5DDD0] font-medium", children: "Pr\xE9-visualizar" }),
              " para ver efeitos e transi\xE7\xF5es ao vivo no palco antes de aplicar."
            ] }),
            /* @__PURE__ */ jsx(
              "div",
              {
                role: "group",
                "aria-label": "Filtrar biblioteca de efeitos visuais",
                className: "flex flex-wrap gap-1",
                children: FX_CATEGORIES.map((cat) => {
                  const active = fxCategory === cat.id;
                  return /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      "aria-pressed": active,
                      onClick: () => setFxCategory(cat.id),
                      className: `px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${active ? "bg-[#2A231E] border-[#C84332] text-[#F5EFE2]" : "bg-[#141210] border-[#292521] text-[#9E9485] hover:text-[#ECE5D8] hover:border-[#3E3831]"}`,
                      children: cat.label
                    },
                    cat.id
                  );
                })
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "space-y-2.5", children: filteredFxItems.map((item) => /* @__PURE__ */ jsx(
              FxPreviewCard,
              {
                item,
                baseScene: activeScene,
                nextScene,
                isPinned: pinnedFx?.id === item.id,
                isApplied: isFxCurrentlyActive(activeScene, item),
                onHoverStart: onHoverFxStart,
                onHoverEnd: onHoverFxEnd,
                onTogglePin: onTogglePinFx,
                onApply: onApplyFx
              },
              item.id
            )) })
          ] }),
          tab === "layers" && /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => uploadInputRef.current?.click(),
                  className: "w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#F3ECE0] bg-[#25211D] hover:bg-[#2F2A25] border border-[#38322C] rounded-md transition-colors cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsx(ImagePlus, { className: "w-3.5 h-3.5 text-[#D1A95A]", "aria-hidden": "true" }),
                    "Importar Arte (PNG / JPG)"
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref: uploadInputRef,
                  type: "file",
                  accept: "image/png,image/jpeg,image/webp",
                  "aria-label": "Selecionar imagem para nova camada",
                  className: "hidden",
                  onChange: (e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                    e.target.value = "";
                  }
                }
              )
            ] }),
            /* @__PURE__ */ jsx("div", { className: "space-y-1.5", role: "list", "aria-label": "Lista de camadas da cena", children: [...activeScene.layers].reverse().map((layer) => {
              const isSelected = selectedLayer?.id === layer.id;
              return /* @__PURE__ */ jsxs(
                "div",
                {
                  role: "listitem",
                  className: `flex items-center gap-2 px-2.5 py-2 rounded-md border transition-colors ${isSelected ? "border-[#C84332] bg-[#241F1C]" : "border-[#27231F] bg-[#1C1A17] hover:border-[#3A342E]"}`,
                  children: [
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => onUpdateLayer(layer.id, { visible: !layer.visible }),
                        "aria-label": `${layer.visible ? "Ocultar" : "Mostrar"} camada ${layer.name}`,
                        className: "p-1 text-[#9E9485] hover:text-[#F2ECE0] transition-colors cursor-pointer shrink-0",
                        children: layer.visible ? /* @__PURE__ */ jsx(Eye, { className: "w-3.5 h-3.5", "aria-hidden": "true" }) : /* @__PURE__ */ jsx(EyeOff, { className: "w-3.5 h-3.5 opacity-50", "aria-hidden": "true" })
                      }
                    ),
                    /* @__PURE__ */ jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => setSelectedLayerId(layer.id),
                        className: "flex-1 min-w-0 text-left cursor-pointer",
                        children: [
                          /* @__PURE__ */ jsx(
                            "div",
                            {
                              className: `text-xs font-medium truncate ${layer.visible ? "text-[#EFE8DB]" : "text-[#736B60] line-through"}`,
                              children: layer.name
                            }
                          ),
                          /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-[#8E8475] tabular-nums", children: [
                            "Z ",
                            layer.depth.toFixed(2),
                            " \xB7 ",
                            Math.round(layer.opacity * 100),
                            "%"
                          ] })
                        ]
                      }
                    ),
                    layer.kind === "custom-image" && /* @__PURE__ */ jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => onRemoveLayer(layer.id),
                        "aria-label": `Remover camada ${layer.name}`,
                        className: "p-1 text-[#8E8475] hover:text-[#E25A48] transition-colors cursor-pointer shrink-0",
                        children: /* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                      }
                    )
                  ]
                },
                layer.id
              );
            }) }),
            selectedLayer && /* @__PURE__ */ jsxs("div", { className: "pt-3 border-t border-[#2A2622] space-y-3", children: [
              /* @__PURE__ */ jsxs("div", { className: "text-xs font-semibold text-[#F3ECE0] truncate", children: [
                "Ajustes: ",
                selectedLayer.name
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[11px] text-[#A89E8E]", children: "Anima\xE7\xE3o da Camada" }),
                /* @__PURE__ */ jsx(
                  "select",
                  {
                    value: selectedLayer.animation,
                    onChange: (e) => onUpdateLayer(selectedLayer.id, {
                      animation: e.target.value
                    }),
                    className: "w-full bg-[#121110] border border-[#302B26] rounded px-2.5 py-1.5 text-xs text-[#ECE5D8] focus-visible:outline-2 focus-visible:outline-[#C84332]",
                    children: LAYER_ANIMATIONS.map((anim) => /* @__PURE__ */ jsx("option", { value: anim.id, children: anim.name }, anim.id))
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-[11px]", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[#A89E8E]", children: "Profundidade 2.5D (Parallax)" }),
                  /* @__PURE__ */ jsx("span", { className: "font-mono tabular-nums text-[#DDD4C4]", children: selectedLayer.depth.toFixed(2) })
                ] }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "range",
                    min: 0,
                    max: 1.8,
                    step: 0.05,
                    value: selectedLayer.depth,
                    onChange: (e) => onUpdateLayer(selectedLayer.id, { depth: Number(e.target.value) }),
                    className: "studio-slider"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-[11px]", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[#A89E8E]", children: "Opacidade" }),
                  /* @__PURE__ */ jsxs("span", { className: "font-mono tabular-nums text-[#DDD4C4]", children: [
                    Math.round(selectedLayer.opacity * 100),
                    "%"
                  ] })
                ] }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "range",
                    min: 0,
                    max: 1,
                    step: 0.05,
                    value: selectedLayer.opacity,
                    onChange: (e) => onUpdateLayer(selectedLayer.id, { opacity: Number(e.target.value) }),
                    className: "studio-slider"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-[11px]", children: [
                  /* @__PURE__ */ jsx("span", { className: "text-[#A89E8E]", children: "Escala" }),
                  /* @__PURE__ */ jsxs("span", { className: "font-mono tabular-nums text-[#DDD4C4]", children: [
                    Math.round(selectedLayer.scale * 100),
                    "%"
                  ] })
                ] }),
                /* @__PURE__ */ jsx(
                  "input",
                  {
                    type: "range",
                    min: 0.5,
                    max: 1.6,
                    step: 0.05,
                    value: selectedLayer.scale,
                    onChange: (e) => onUpdateLayer(selectedLayer.id, { scale: Number(e.target.value) }),
                    className: "studio-slider"
                  }
                )
              ] }),
              selectedLayer.kind === "custom-image" && /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[11px] text-[#A89E8E]", children: "Mesclagem no Pergaminho" }),
                /* @__PURE__ */ jsxs(
                  "select",
                  {
                    value: selectedLayer.blendMode ?? "multiply",
                    onChange: (e) => onUpdateLayer(selectedLayer.id, {
                      blendMode: e.target.value
                    }),
                    className: "w-full bg-[#121110] border border-[#302B26] rounded px-2.5 py-1.5 text-xs text-[#ECE5D8]",
                    children: [
                      /* @__PURE__ */ jsx("option", { value: "multiply", children: "Tinta (Multiplicar no papel)" }),
                      /* @__PURE__ */ jsx("option", { value: "source-over", children: "Normal (Opaco)" }),
                      /* @__PURE__ */ jsx("option", { value: "screen", children: "Luz Espiritual (Tela)" })
                    ]
                  }
                )
              ] })
            ] })
          ] })
        ] })
      ]
    }
  );
});
export {
  LeftDock
};
