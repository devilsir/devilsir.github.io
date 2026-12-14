import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { BookmarkPlus, Download, X } from "lucide-react";
import { CAMERA_PRESETS, COLOR_PALETTES, TRANSITION_TYPES } from "../engine/presets.js";
const PRESET_CATEGORIES = [
  "Template do Usu\xE1rio",
  "Abertura de Cap\xEDtulo",
  "Clima e Atmosfera",
  "Confronto Dram\xE1tico",
  "C\xE2mera e Ritmo",
  "Paisagem Sumi-\xEA"
];
function SavePresetModal({
  open,
  scene,
  onClose,
  onSave
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(PRESET_CATEGORIES[0]);
  const [summary, setSummary] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [downloadJson, setDownloadJson] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  useEffect(() => {
    if (open) {
      setName(`${scene.name} (Template)`);
      setCategory(PRESET_CATEGORIES[0]);
      setSummary("");
      setTagsInput("");
      setDownloadJson(true);
      setErrorMessage(null);
    }
  }, [open, scene.name]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);
  if (!open) return null;
  const paletteName = COLOR_PALETTES[scene.palette]?.name ?? scene.palette;
  const cameraName = CAMERA_PRESETS.find((c) => c.id === scene.camera.preset)?.name ?? scene.camera.preset;
  const transitionName = TRANSITION_TYPES.find((t) => t.id === scene.transition)?.name ?? scene.transition;
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMessage("Informe um nome para salvar o template de anima\xE7\xE3o.");
      return;
    }
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    onSave({
      name: trimmed,
      category,
      summary: summary.trim(),
      tags,
      downloadJson
    });
    onClose();
  };
  const shouldAutoFocus = typeof window === "undefined" || !window.matchMedia?.("(pointer: coarse)").matches;
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "save-preset-title",
      className: "studio-preset-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4",
      children: /* @__PURE__ */ jsxs("div", { className: "studio-preset-dialog max-h-[calc(100dvh-2rem)] flex flex-col w-full max-w-[480px] rounded-xl bg-[#181614] border border-[#322D28] shadow-2xl overflow-hidden", children: [
        /* @__PURE__ */ jsxs("div", { className: "shrink-0 flex items-center justify-between px-5 py-4 border-b border-[#2A2622]", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(
              "h2",
              {
                id: "save-preset-title",
                className: "font-display text-base font-semibold text-[#F5EFE2]",
                children: "Salvar Preset / Template (JSON)"
              }
            ),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-[#9E9485] mt-0.5", children: "Salva c\xE2mera, camadas, paleta, transi\xE7\xE3o e efeitos para reutiliza\xE7\xE3o imediata." })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: onClose,
              "aria-label": "Fechar janela de salvar preset",
              className: "p-1.5 rounded-md text-[#A69C8D] hover:text-[#FAF6EE] hover:bg-[#26221E] transition-colors cursor-pointer",
              children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4", "aria-hidden": "true" })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, noValidate: true, className: "flex-1 min-h-0 flex flex-col overflow-hidden", children: [
          /* @__PURE__ */ jsxs("div", { className: "studio-preset-form-body flex-1 min-h-0 overflow-y-auto p-5 space-y-4", children: [
          /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
            /* @__PURE__ */ jsxs("span", { className: "text-xs font-medium text-[#DCD3C3]", children: [
              "Nome do Template ",
              /* @__PURE__ */ jsx("span", { className: "text-[#E25A48]", children: "*" })
            ] }),
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "text",
                value: name,
                onChange: (e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                },
                placeholder: "Ex.: Tempestade sobre Kun-Lai",
                required: true,
                autoFocus: shouldAutoFocus,
                className: "w-full bg-[#121110] border border-[#342F2A] rounded-md px-3 py-2 text-xs text-[#F5EFE2] placeholder-[#6F675C] focus-visible:outline-2 focus-visible:outline-[#C84332]"
              }
            ),
            errorMessage && /* @__PURE__ */ jsx("p", { role: "alert", className: "text-[11px] text-[#EC7061]", children: errorMessage })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [
            /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-[#DCD3C3]", children: "Categoria" }),
              /* @__PURE__ */ jsx(
                "select",
                {
                  value: category,
                  onChange: (e) => setCategory(e.target.value),
                  className: "w-full bg-[#121110] border border-[#342F2A] rounded-md px-2.5 py-2 text-xs text-[#ECE5D8] focus-visible:outline-2 focus-visible:outline-[#C84332]",
                  children: PRESET_CATEGORIES.map((cat) => /* @__PURE__ */ jsx("option", { value: cat, children: cat }, cat))
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-[#DCD3C3]", children: "Tags (opcional)" }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "text",
                  value: tagsInput,
                  onChange: (e) => setTagsInput(e.target.value),
                  placeholder: "vento, jade, abertura",
                  className: "w-full bg-[#121110] border border-[#342F2A] rounded-md px-3 py-2 text-xs text-[#ECE5D8] placeholder-[#6F675C] focus-visible:outline-2 focus-visible:outline-[#C84332]"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "block space-y-1", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-[#DCD3C3]", children: "Descri\xE7\xE3o (opcional)" }),
            /* @__PURE__ */ jsx(
              "textarea",
              {
                rows: 2,
                value: summary,
                onChange: (e) => setSummary(e.target.value),
                placeholder: "Notas sobre o clima, ritmo ou uso deste template...",
                className: "w-full bg-[#121110] border border-[#342F2A] rounded-md px-3 py-2 text-xs text-[#ECE5D8] placeholder-[#6F675C] resize-none focus-visible:outline-2 focus-visible:outline-[#C84332]"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rounded-lg bg-[#131110] border border-[#292521] p-3", children: [
            /* @__PURE__ */ jsx("div", { className: "text-[11px] font-semibold text-[#B89B62] mb-2", children: "Par\xE2metros capturados da cena atual" }),
            /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[#8E8475]", children: "Dura\xE7\xE3o" }),
                /* @__PURE__ */ jsxs("span", { className: "font-mono tabular-nums text-[#E5DDD0]", children: [
                  scene.duration.toFixed(1),
                  "s"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[#8E8475]", children: "Planos 2.5D" }),
                /* @__PURE__ */ jsx("span", { className: "font-mono tabular-nums text-[#E5DDD0]", children: scene.layers.length })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[#8E8475]", children: "Paleta" }),
                /* @__PURE__ */ jsx("span", { className: "text-[#E5DDD0] truncate", children: paletteName })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-2", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[#8E8475]", children: "C\xE2mera" }),
                /* @__PURE__ */ jsx("span", { className: "text-[#E5DDD0] truncate", children: cameraName })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "col-span-2 flex justify-between gap-2 pt-1 border-t border-[#221F1B]", children: [
                /* @__PURE__ */ jsx("span", { className: "text-[#8E8475]", children: "Transi\xE7\xE3o" }),
                /* @__PURE__ */ jsx("span", { className: "text-[#E5DDD0] truncate", children: transitionName })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-2.5 cursor-pointer select-none", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                type: "checkbox",
                checked: downloadJson,
                onChange: (e) => setDownloadJson(e.target.checked),
                className: "w-4 h-4 accent-[#C84332] rounded"
              }
            ),
            /* @__PURE__ */ jsxs("span", { className: "text-xs text-[#DDD4C4]", children: [
              "Tamb\xE9m baixar arquivo ",
              /* @__PURE__ */ jsx("code", { className: "font-mono text-[#D3B266]", children: ".sumipreset.json" }),
              " para backup e compartilhamento"
            ] })
          ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "shrink-0 px-5 py-3.5 bg-[#141210] flex items-center justify-end gap-2 border-t border-[#2A2622]", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: onClose,
                className: "px-3.5 py-2 text-xs font-medium text-[#B8AEA0] hover:text-[#FAF6EE] hover:bg-[#26221E] rounded-md transition-colors cursor-pointer",
                children: "Cancelar"
              }
            ),
            /* @__PURE__ */ jsxs(
              "button",
              {
                type: "submit",
                className: "inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF6EE] bg-[#C84332] hover:bg-[#D94D3B] rounded-md transition-colors whitespace-nowrap cursor-pointer",
                children: [
                  downloadJson ? /* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5", "aria-hidden": "true" }) : /* @__PURE__ */ jsx(BookmarkPlus, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                  "Salvar Template"
                ]
              }
            )
          ] })
        ] })
      ] })
    }
  );
}
export {
  SavePresetModal
};
