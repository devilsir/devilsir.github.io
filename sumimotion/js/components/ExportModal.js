import { jsx, jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { Download, Film, X } from "lucide-react";
import { downloadBlob, getSupportedVideoFormat, recordVideoWebM } from "../engine/exporter.js";
import { renderSceneWithTransition, renderSingleScene } from "../engine/renderer.js";
import { voiceClips } from "../engine/sceneAudio.js";
import {
  formatTimecode,
  getTotalDuration,
  resolvePlaybackFrame
} from "../engine/timeline.js";
function ExportModal({
  open,
  scenes,
  activeSceneIndex,
  onClose
}) {
  const [scope, setScope] = useState("scene");
  const [resolution, setResolution] = useState("720p");
  const [includeVoices, setIncludeVoices] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);
  const [completedMsg, setCompletedMsg] = useState(null);
  const abortRef = useRef(null);
  if (!open) return null;
  const activeScene = scenes[activeSceneIndex] ?? scenes[0];
  const exportScenes = scope === "sequence" ? scenes : [activeScene];
  const hasVoices = exportScenes.some((scene) => voiceClips(scene).some((clip) => clip.start < Math.max(1, scene.duration)));
  const durationSeconds = scope === "sequence" ? getTotalDuration(scenes) : Math.max(1, activeScene.duration);
  const detectedFormat = getSupportedVideoFormat(hasVoices && includeVoices);
  const formatLabel = detectedFormat?.label ?? "WebM";
  const handleStartExport = async () => {
    if (abortRef.current) return;
    setIsExporting(true);
    setProgress(0);
    setErrorMsg(null);
    setCompletedMsg(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const dims = resolution === "1080p" ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
    try {
      const blob = await recordVideoWebM({
        durationSeconds,
        fps: 30,
        width: dims.width,
        height: dims.height,
        signal: controller.signal,
        voiceScenes: hasVoices && includeVoices ? exportScenes : [],
        onProgress: (ratio) => setProgress(ratio),
        renderAtTime: (ctx, w, h, tSec) => {
          if (scope === "sequence") {
            const res = resolvePlaybackFrame(scenes, tSec);
            const cur = scenes[res.sceneIndex];
            const next = res.nextSceneIndex !== null ? scenes[res.nextSceneIndex] : null;
            renderSceneWithTransition(
              ctx,
              w,
              h,
              cur,
              res.localTime,
              next,
              res.transitionProgress
            );
          } else {
            renderSingleScene(ctx, w, h, activeScene, tSec);
          }
        }
      });
      const isMp4 = (blob.type || detectedFormat?.mimeType || "").toLowerCase().includes("mp4");
      const ext = isMp4 ? "mp4" : "webm";
      const filename = scope === "sequence" ? `sumimotion-historia-completa.${ext}` : `sumimotion-${activeScene.presetId}.${ext}`;
      downloadBlob(blob, filename);
      setCompletedMsg(`Arquivo ${filename} baixado com sucesso.`);
    } catch (err) {
      if (err.name !== "AbortError") {
        setErrorMsg(err.message || "N\xE3o foi poss\xEDvel exportar o v\xEDdeo.");
      }
    } finally {
      setIsExporting(false);
      abortRef.current = null;
    }
  };
  const handleCancelOrClose = () => {
    if (isExporting && abortRef.current) {
      abortRef.current.abort();
      return;
    }
    onClose();
  };
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "export-modal-title",
      className: "studio-export-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4",
      children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-lg bg-[#1A1816] border border-[#302B26] shadow-2xl overflow-hidden", children: [
        /* @__PURE__ */ jsxs("div", { className: "px-5 py-4 border-b border-[#2A2622] flex items-center justify-between", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(Film, { className: "w-4 h-4 text-[#C84332]", "aria-hidden": "true" }),
            /* @__PURE__ */ jsx(
              "h2",
              {
                id: "export-modal-title",
                className: "text-sm font-semibold text-[#F4EFE4]",
                children: "Exportar Anima\xE7\xE3o em V\xEDdeo"
              }
            )
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: handleCancelOrClose,
              "aria-label": "Fechar janela de exporta\xE7\xE3o",
              className: "p-1 text-[#9E9485] hover:text-[#F4EFE4] rounded cursor-pointer",
              children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "p-5 space-y-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-[#CFC6B8]", children: "Escopo da Grava\xE7\xE3o" }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  disabled: isExporting,
                  onClick: () => setScope("scene"),
                  className: `px-3 py-2.5 rounded-md border text-left transition-colors cursor-pointer ${scope === "scene" ? "border-[#C84332] bg-[#261F1C]" : "border-[#2D2823] bg-[#141210] hover:border-[#423B34]"}`,
                  children: [
                    /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-[#F4EFE4]", children: "Cena Atual" }),
                    /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-[#9E9485] tabular-nums mt-0.5", children: [
                      formatTimecode(activeScene.duration),
                      " \xB7 1 cena"
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  disabled: isExporting,
                  onClick: () => setScope("sequence"),
                  className: `px-3 py-2.5 rounded-md border text-left transition-colors cursor-pointer ${scope === "sequence" ? "border-[#C84332] bg-[#261F1C]" : "border-[#2D2823] bg-[#141210] hover:border-[#423B34]"}`,
                  children: [
                    /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-[#F4EFE4]", children: "Todas as cenas" }),
                    /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-[#9E9485] tabular-nums mt-0.5", children: [
                      formatTimecode(getTotalDuration(scenes)),
                      " \xB7 ",
                      scenes.length,
                      " cenas"
                    ] })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-[#CFC6B8]", children: `Resolu\xE7\xE3o (${formatLabel} \xB7 30 fps)` }),
            /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-2", children: [
              { id: "720p", label: "HD 1280 \xD7 720" },
              { id: "1080p", label: "Full HD 1920 \xD7 1080" }
            ].map((opt) => /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                disabled: isExporting,
                onClick: () => setResolution(opt.id),
                className: `px-3 py-2 rounded-md border text-xs font-medium transition-colors cursor-pointer ${resolution === opt.id ? "border-[#C84332] bg-[#261F1C] text-[#F4EFE4]" : "border-[#2D2823] bg-[#141210] text-[#9E9485] hover:text-[#ECE5D8]"}`,
                children: opt.label
              },
              opt.id
            )) })
          ] }),
          jsxs("div", { className:"studio-export-voice", children:[
            jsxs("label", { className: "studio-export-audio", children: [
              jsx("input", { type: "checkbox", checked: hasVoices && includeVoices, disabled: isExporting || !hasVoices, "aria-describedby":hasVoices ? undefined : "studio-export-no-voices", onChange: (event) => setIncludeVoices(event.target.checked) }),
              `Incluir vozes no ${formatLabel}`
            ] }),
            !hasVoices && jsx("p",{id:"studio-export-no-voices",children:"Não há áudio de voz nas cenas selecionadas. Adicione-o em Texto e vozes."})
          ] }),
          isExporting && /* @__PURE__ */ jsxs("div", { className: "space-y-1.5 pt-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between text-xs", children: [
              /* @__PURE__ */ jsx("span", { className: "text-[#DDD4C4]", children: "Renderizando quadros em tempo real\u2026" }),
              /* @__PURE__ */ jsxs("span", { className: "font-mono tabular-nums text-[#D3B266]", children: [
                Math.round(progress * 100),
                "%"
              ] })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "h-2 w-full rounded bg-[#282420] overflow-hidden", children: /* @__PURE__ */ jsx(
              "div",
              {
                className: "h-full bg-[#C84332] transition-all duration-100",
                style: { width: `${Math.round(progress * 100)}%` }
              }
            ) })
          ] }),
          errorMsg && /* @__PURE__ */ jsx("p", { className: "text-xs text-[#E87A6B] bg-[#2E1A18] border border-[#5B2923] rounded px-3 py-2", children: errorMsg }),
          completedMsg && /* @__PURE__ */ jsx("p", { className: "text-xs text-[#A5D6B5] bg-[#19281E] border border-[#2C4B36] rounded px-3 py-2", children: completedMsg })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "px-5 py-3.5 bg-[#141210] border-t border-[#2A2622] flex items-center justify-end gap-2.5", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: handleCancelOrClose,
              className: "px-3.5 py-2 text-xs font-medium text-[#B8AEA0] hover:text-[#F4EFE4] rounded-md transition-colors cursor-pointer",
              children: isExporting ? "Cancelar" : "Fechar"
            }
          ),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              disabled: isExporting,
              onClick: handleStartExport,
              className: "inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF6EE] bg-[#C84332] hover:bg-[#D94D3B] disabled:opacity-50 rounded-md transition-colors cursor-pointer",
              children: [
                /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                isExporting ? "Gravando\u2026" : "Iniciar Exporta\xE7\xE3o"
              ]
            }
          )
        ] })
      ] })
    }
  );
}
export {
  ExportModal
};
