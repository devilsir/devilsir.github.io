import { jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ExportModal } from "./components/ExportModal.js";
import { LeftDock } from "./components/LeftDock.js";
import { RightDock } from "./components/RightDock.js";
import { SavePresetModal } from "./components/SavePresetModal.js";
import { StageViewport } from "./components/StageViewport.js";
import { StoryboardTimeline } from "./components/StoryboardTimeline.js";
import { TopBar } from "./components/TopBar.js";
import { VoiceStudio } from "./components/VoiceStudio.js";
import { voiceClips } from "./engine/sceneAudio.js";
import { downloadBlob, exportProjectJson, parseProjectJson } from "./engine/exporter.js";
import {
  createDefaultStoryboard,
  createPart1Storyboard,
  createPart2Storyboard,
  createPart3Storyboard,
  createPart4Storyboard,
  createPart5Storyboard,
  createPreludeStoryboard,
  SCENE_PRESETS
} from "./engine/presets.js";
import {
  createCustomPresetFromScene,
  loadStoredCustomPresets,
  parsePresetConfigJson,
  saveStoredCustomPresets,
  serializePresetConfig,
  toPresetDefinition
} from "./engine/presetStore.js";
import {
  addCustomImageLayerToScene,
  addSceneToStoryboard,
  duplicateSceneInStoryboard,
  getSceneStartTime,
  removeSceneFromStoryboard,
  reorderSceneInStoryboard,
  updateLayerInScene
} from "./engine/timeline.js";
function slugifyFilename(name) {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "sumimotion-preset";
}
function App() {
  const [scenes, setScenes] = useState(() => createDefaultStoryboard());
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playMode, setPlayMode] = useState("scene");
  const [seekState, setSeekState] = useState({ version: 0, seconds: 0 });
  const [exportOpen, setExportOpen] = useState(false);
  const [savePresetOpen, setSavePresetOpen] = useState(false);
  const [customPresets, setCustomPresets] = useState(
    () => loadStoredCustomPresets()
  );
  const [hoveredFx, setHoveredFx] = useState(null);
  const [pinnedFx, setPinnedFx] = useState(null);
  const [notice, setNotice] = useState(null);
  const [voiceSource, setVoiceSource] = useState(null);
  const [mobilePanel, setMobilePanel] = useState("stage");
  const safeActiveIndex = Math.min(activeSceneIndex, Math.max(0, scenes.length - 1));
  const activeScene = scenes[safeActiveIndex];
  const activePreviewFx = hoveredFx ?? pinnedFx;
  const fallbackTransitionTarget = useMemo(() => SCENE_PRESETS[2].createScene(), []);
  const nextSceneForPreview = scenes.length > 1 ? scenes[(safeActiveIndex + 1) % scenes.length] : fallbackTransitionTarget;
  useEffect(() => {
    saveStoredCustomPresets(customPresets);
  }, [customPresets]);
  const showNotice = useCallback((message) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((cur) => cur === message ? null : cur);
    }, 3400);
  }, []);
  const seekTo = useCallback((seconds) => {
    setSeekState((prev) => ({ version: prev.version + 1, seconds }));
  }, []);
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || exportOpen || savePresetOpen || voiceSource !== null) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, button, a, summary, [contenteditable]")) return;
      if (e.code === "Space") {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.code === "Escape" && pinnedFx) {
        setPinnedFx(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exportOpen, savePresetOpen, pinnedFx, voiceSource]);
  const updateActiveScene = useCallback(
    (updater) => {
      setScenes(
        (prev) => prev.map((scene, idx) => idx === safeActiveIndex ? updater(scene) : scene)
      );
    },
    [safeActiveIndex]
  );
  const handleApplyPreset = useCallback(
    (preset) => {
      const fresh = preset.createScene();
      setScenes(
        (prev) => prev.map((s, idx) => idx === safeActiveIndex ? { ...fresh, id: s.id, ...(s.voiceClips && { voiceClips: s.voiceClips }) } : s)
      );
      setPinnedFx(null);
      seekTo(playMode === "sequence" ? getSceneStartTime(scenes, safeActiveIndex) : 0);
      showNotice(`Preset \u201C${preset.name}\u201D aplicado na cena atual.`);
    },
    [playMode, safeActiveIndex, scenes, seekTo, showNotice]
  );
  const handleAddPresetScene = useCallback(
    (preset) => {
      const created = preset.createScene();
      setScenes((prev) => {
        const next = addSceneToStoryboard(prev, created);
        setActiveSceneIndex(next.length - 1);
        return next;
      });
      setPlayMode("scene");
      setPinnedFx(null);
      seekTo(0);
      showNotice(`Cena \u201C${preset.name}\u201D adicionada ao storyboard.`);
    },
    [seekTo, showNotice]
  );
  const handleLoadChapterStoryboard = useCallback(
    (chapter) => {
      const nextScenes = chapter === "prelude" ? createPreludeStoryboard() : chapter === "part-1" ? createPart1Storyboard() : chapter === "part-2" ? createPart2Storyboard() : chapter === "part-3" ? createPart3Storyboard() : chapter === "part-4" ? createPart4Storyboard() : createPart5Storyboard();
      setScenes(nextScenes);
      setActiveSceneIndex(0);
      setPlayMode("sequence");
      setPinnedFx(null);
      setHoveredFx(null);
      setIsPlaying(true);
      seekTo(0);
      showNotice(
        chapter === "prelude" ? `Roteiro completo do Prel\xFAdio: A Vis\xE3o (${nextScenes.length} cenas) carregado.` : chapter === "part-1" ? `Roteiro completo da Parte I: D\xFAvida (${nextScenes.length} cenas) carregado.` : chapter === "part-2" ? `Roteiro completo da Parte II: Desespero (${nextScenes.length} cenas) carregado.` : chapter === "part-3" ? `Roteiro completo da Parte III: Medo (${nextScenes.length} cenas) carregado.` : chapter === "part-4" ? `Roteiro completo da Parte IV: Raiva (${nextScenes.length} cenas) carregado.` : `Roteiro completo da Parte V: A Cis\xE3o (${nextScenes.length} cenas) carregado.`
      );
    },
    [seekTo, showNotice]
  );
  const handleExportCustomPresetJson = useCallback(
    (record) => {
      const jsonText = serializePresetConfig(record);
      const blob = new Blob([jsonText], { type: "application/json" });
      downloadBlob(blob, `${slugifyFilename(record.name)}.sumipreset.json`);
      showNotice(`Configura\xE7\xE3o \u201C${record.name}\u201D baixada em JSON.`);
    },
    [showNotice]
  );
  const handleSaveCustomPreset = useCallback(
    (meta) => {
      const record = createCustomPresetFromScene(activeScene, meta);
      setCustomPresets((prev) => [record, ...prev]);
      if (meta.downloadJson) {
        const jsonText = serializePresetConfig(record);
        const blob = new Blob([jsonText], { type: "application/json" });
        downloadBlob(blob, `${slugifyFilename(record.name)}.sumipreset.json`);
        showNotice(`Template \u201C${record.name}\u201D salvo e baixado em JSON.`);
      } else {
        showNotice(`Template \u201C${record.name}\u201D salvo na biblioteca.`);
      }
    },
    [activeScene, showNotice]
  );
  const handleImportPresetJsonFile = useCallback(
    (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const parsed = parsePresetConfigJson(reader.result);
        if (!parsed.ok) {
          showNotice(parsed.error);
          return;
        }
        const imported = parsed.preset;
        setCustomPresets((prev) => [
          imported,
          ...prev.filter((item) => item.id !== imported.id)
        ]);
        handleApplyPreset(toPresetDefinition(imported));
        showNotice(`Template JSON \u201C${imported.name}\u201D importado e aplicado.`);
      };
      reader.readAsText(file);
    },
    [handleApplyPreset, showNotice]
  );
  const handleDeleteCustomPreset = useCallback(
    (id) => {
      setCustomPresets((prev) => prev.filter((item) => item.id !== id));
      showNotice("Template removido da biblioteca local.");
    },
    [showNotice]
  );
  const handleHoverFxStart = useCallback((item) => {
    setHoveredFx(item);
  }, []);
  const handleHoverFxEnd = useCallback((item) => {
    setHoveredFx((cur) => cur?.id === item.id ? null : cur);
  }, []);
  const handleTogglePinFx = useCallback((item) => {
    const willPin = pinnedFx?.id !== item.id;
    setPinnedFx(willPin ? item : null);
    if (willPin && typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobilePanel("stage");
    }
  }, [pinnedFx]);
  const handleApplyFx = useCallback(
    (item) => {
      updateActiveScene((scene) => item.applyToScene(scene));
      setHoveredFx(null);
      setPinnedFx(null);
      showNotice(`\u201C${item.name}\u201D aplicado na cena atual.`);
    },
    [showNotice, updateActiveScene]
  );
  const handleAddBlankOrNextScene = useCallback(() => {
    const nextPreset = SCENE_PRESETS[scenes.length % SCENE_PRESETS.length];
    handleAddPresetScene(nextPreset);
  }, [handleAddPresetScene, scenes.length]);
  const handleSelectScene = useCallback(
    (index) => {
      setActiveSceneIndex(index);
      if (playMode === "sequence") {
        seekTo(getSceneStartTime(scenes, index));
      } else {
        seekTo(0);
      }
    },
    [playMode, scenes, seekTo]
  );
  const handleDuplicateScene = useCallback((index) => {
    setScenes((prev) => duplicateSceneInStoryboard(prev, index));
    setActiveSceneIndex(index + 1);
  }, []);
  const handleRemoveScene = useCallback(
    (index) => {
      setScenes((prev) => {
        const next = removeSceneFromStoryboard(prev, index);
        if (safeActiveIndex >= next.length) {
          setActiveSceneIndex(Math.max(0, next.length - 1));
        }
        return next;
      });
    },
    [safeActiveIndex]
  );
  const handleMoveScene = useCallback(
    (fromIndex, toIndex) => {
      setScenes((prev) => reorderSceneInStoryboard(prev, fromIndex, toIndex));
      if (safeActiveIndex === fromIndex) {
        setActiveSceneIndex(toIndex);
      }
    },
    [safeActiveIndex]
  );
  const handleChangeTransition = useCallback(
    (index, transition) => {
      setScenes(
        (prev) => prev.map((scene, idx) => idx === index ? { ...scene, transition } : scene)
      );
    },
    []
  );
  const handleUpdateLayer = useCallback(
    (layerId, patch) => {
      updateActiveScene((scene) => updateLayerInScene(scene, layerId, patch));
    },
    [updateActiveScene]
  );
  const handleAddCustomImage = useCallback(
    (name, dataUrl) => {
      updateActiveScene((scene) => addCustomImageLayerToScene(scene, name, dataUrl));
      showNotice(`Camada \u201C${name}\u201D importada com mesclagem de tinta.`);
    },
    [showNotice, updateActiveScene]
  );
  const handleRemoveLayer = useCallback(
    (layerId) => {
      updateActiveScene((scene) => ({
        ...scene,
        layers: scene.layers.filter((l) => l.id !== layerId)
      }));
    },
    [updateActiveScene]
  );
  const handleUpdateEffects = useCallback(
    (patch) => {
      updateActiveScene((scene) => ({
        ...scene,
        effects: { ...scene.effects, ...patch }
      }));
    },
    [updateActiveScene]
  );
  const handleUpdateText = useCallback(
    (patch) => {
      updateActiveScene((scene) => ({
        ...scene,
        text: { ...scene.text, ...patch }
      }));
    },
    [updateActiveScene]
  );
  const handlePlayFullSequence = useCallback(() => {
    setPinnedFx(null);
    setHoveredFx(null);
    setPlayMode("sequence");
    setActiveSceneIndex(0);
    setIsPlaying(true);
    seekTo(0);
  }, [seekTo]);
  const handleSaveProject = useCallback(() => {
    exportProjectJson("sumimotion-projeto", scenes);
    showNotice("Projeto salvo em arquivo JSON.");
  }, [scenes, showNotice]);
  const handleLoadProjectFile = useCallback(
    (file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        const projectParsed = parseProjectJson(reader.result);
        if (projectParsed) {
          setScenes(projectParsed.scenes);
          setActiveSceneIndex(0);
          seekTo(0);
          showNotice(`Projeto \u201C${projectParsed.projectName}\u201D carregado.`);
          return;
        }
        const presetParsed = parsePresetConfigJson(reader.result);
        if (presetParsed.ok) {
          const imported = presetParsed.preset;
          setCustomPresets((prev) => [
            imported,
            ...prev.filter((item) => item.id !== imported.id)
          ]);
          handleApplyPreset(toPresetDefinition(imported));
          showNotice(`Template JSON \u201C${imported.name}\u201D importado e aplicado.`);
          return;
        }
        showNotice("Arquivo JSON inv\xE1lido para o SumiMotion.");
      };
      reader.readAsText(file);
    },
    [handleApplyPreset, seekTo, showNotice]
  );
  const handleResetProject = useCallback(() => {
    setScenes(createDefaultStoryboard());
    setActiveSceneIndex(0);
    setPlayMode("scene");
    setPinnedFx(null);
    setHoveredFx(null);
    setIsPlaying(true);
    seekTo(0);
    showNotice("Storyboard de demonstra\xE7\xE3o restaurado.");
  }, [seekTo, showNotice]);
  const handleOpenSavePreset = useCallback(() => setSavePresetOpen(true), []);
  const handleOpenExport = useCallback(() => setExportOpen(true), []);
  const handleTogglePlay = useCallback(() => setIsPlaying((p) => !p), []);
  const handleChangePlayMode = useCallback(
    (mode) => {
      setPlayMode(mode);
      seekTo(mode === "sequence" ? getSceneStartTime(scenes, safeActiveIndex) : 0);
    },
    [safeActiveIndex, scenes, seekTo]
  );
  const handleCancelPreviewFx = useCallback(() => {
    setPinnedFx(null);
    setHoveredFx(null);
  }, []);
  const handleUpdateScenePatch = useCallback(
    (patch) => {
      updateActiveScene((scene) => ({ ...scene, ...patch }));
    },
    [updateActiveScene]
  );
  const openVoiceStudio = useCallback((source = "free") => {
    setPinnedFx(null);
    setHoveredFx(null);
    setVoiceSource(source);
  }, []);
  const changeVoiceClips = (update) => updateActiveScene((scene) => ({ ...scene, voiceClips: update(voiceClips(scene)) }));
  return /* @__PURE__ */ jsxs("div", { className: "studio-shell", children: [
    /* @__PURE__ */ jsx(
      TopBar,
      {
        onResetProject: handleResetProject,
        onSaveProject: handleSaveProject,
        onLoadProjectFile: handleLoadProjectFile,
        onOpenExport: handleOpenExport
      }
    ),
    jsx("nav", { className: "studio-mobile-nav", "aria-label": "Áreas do estúdio", children: [
      ["stage", "Cenas"], ["library", "Biblioteca"], ["inspector", "Editar cena"]
    ].map(([panel, label]) => jsx("button", {
      type: "button", "aria-pressed": mobilePanel === panel, onClick: () => setMobilePanel(panel), children: label
    }, panel)) }),
    /* @__PURE__ */ jsxs("main", { className: "studio-workspace", "data-panel": mobilePanel, children: [
      /* @__PURE__ */ jsx(
        LeftDock,
        {
          activeScene,
          nextScene: nextSceneForPreview,
          customPresets,
          pinnedFx,
          onApplyPreset: handleApplyPreset,
          onAddPresetScene: handleAddPresetScene,
          onLoadChapterStoryboard: handleLoadChapterStoryboard,
          onOpenSavePreset: handleOpenSavePreset,
          onExportCustomPresetJson: handleExportCustomPresetJson,
          onImportPresetJsonFile: handleImportPresetJsonFile,
          onDeleteCustomPreset: handleDeleteCustomPreset,
          onHoverFxStart: handleHoverFxStart,
          onHoverFxEnd: handleHoverFxEnd,
          onTogglePinFx: handleTogglePinFx,
          onApplyFx: handleApplyFx,
          onUpdateLayer: handleUpdateLayer,
          onAddCustomImage: handleAddCustomImage,
          onRemoveLayer: handleRemoveLayer
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "studio-stage-column flex-1 min-w-0 min-h-0 flex flex-col", children: [
        /* @__PURE__ */ jsx(
          StageViewport,
          {
            scenes,
            activeSceneIndex: safeActiveIndex,
            nextSceneForPreview,
            previewFx: activePreviewFx,
            isPreviewPinned: pinnedFx !== null,
            isPlaying: isPlaying && voiceSource === null && !exportOpen && !savePresetOpen,
            playMode,
            seekVersion: seekState.version,
            seekTargetSeconds: seekState.seconds,
            onTogglePlay: handleTogglePlay,
            onPlayFullSequence: handlePlayFullSequence,
            onChangePlayMode: handleChangePlayMode,
            onSelectSceneIndex: setActiveSceneIndex,
            onScrubTime: seekTo,
            onApplyPreviewFx: handleApplyFx,
            onCancelPreviewFx: handleCancelPreviewFx
          }
        ),
        /* @__PURE__ */ jsx(
          StoryboardTimeline,
          {
            scenes,
            activeSceneIndex: safeActiveIndex,
            onSelectScene: handleSelectScene,
            onAddScene: handleAddBlankOrNextScene,
            onDuplicateScene: handleDuplicateScene,
            onRemoveScene: handleRemoveScene,
            onMoveScene: handleMoveScene,
            onChangeTransition: handleChangeTransition
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        RightDock,
        {
          activeScene,
          onUpdateScene: handleUpdateScenePatch,
          onUpdateEffects: handleUpdateEffects,
          onUpdateText: handleUpdateText,
          onOpenVoice: openVoiceStudio
        }
      )
    ] }),
    notice && /* @__PURE__ */ jsx(
      "div",
      {
        role: "status",
        "aria-live": "polite",
        className: "studio-toast fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-md bg-[#24201C] border border-[#443C34] text-xs font-medium text-[#F5EFE2] shadow-lg",
        children: notice
      }
    ),
    voiceSource !== null && jsx(VoiceStudio, {
      scene: activeScene,
      initialSource: voiceSource,
      onClose: () => setVoiceSource(null),
      onClipsChange: changeVoiceClips
    }, activeScene.id),
    /* @__PURE__ */ jsx(
      SavePresetModal,
      {
        open: savePresetOpen,
        scene: activeScene,
        onClose: () => setSavePresetOpen(false),
        onSave: handleSaveCustomPreset
      }
    ),
    /* @__PURE__ */ jsx(
      ExportModal,
      {
        open: exportOpen,
        scenes,
        activeSceneIndex: safeActiveIndex,
        onClose: () => setExportOpen(false)
      }
    )
  ] });
}
export {
  App as default
};
