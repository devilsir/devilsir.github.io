import { jsx, jsxs } from "react/jsx-runtime";
import { memo, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Copy, Plus, Trash2 } from "lucide-react";
import { TRANSITION_TYPES } from "../engine/presets.js";
import { formatTimecode, getTotalDuration } from "../engine/timeline.js";
import { SceneThumbnail } from "./SceneThumbnail.js";
const StoryboardTimeline = memo(function StoryboardTimeline2({
  scenes,
  activeSceneIndex,
  onSelectScene,
  onAddScene,
  onDuplicateScene,
  onRemoveScene,
  onMoveScene,
  onChangeTransition
}) {
  const totalDuration = getTotalDuration(scenes);
  const stripRef = useRef(null);
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const card = strip.querySelector(`[data-testid="storyboard-scene-${activeSceneIndex}"]`);
    if (!card) return;
    const cardLeft = card.offsetLeft;
    const cardRight = cardLeft + card.offsetWidth;
    const viewLeft = strip.scrollLeft;
    const viewRight = viewLeft + strip.clientWidth;
    if (cardLeft < viewLeft) {
      strip.scrollTo({ left: Math.max(0, cardLeft - 16), behavior: "auto" });
    } else if (cardRight > viewRight) {
      strip.scrollTo({ left: cardRight - strip.clientWidth + 16, behavior: "auto" });
    }
  }, [activeSceneIndex, scenes]);
  return /* @__PURE__ */ jsxs(
    "section",
    {
      "aria-label": "Storyboard e sequ\xEAncia de cenas",
      className: "studio-storyboard h-[178px] shrink-0 bg-[#151311] border-t border-[#2A2622] flex flex-col",
      children: [
        /* @__PURE__ */ jsxs("div", { className: "px-4 py-1.5 border-b border-[#24201C] flex items-center justify-between gap-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-xs text-[#A89E8E]", children: [
            /* @__PURE__ */ jsx("span", { className: "font-semibold text-[#E8DFCE]", children: "Cenas" }),
            /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" }),
            /* @__PURE__ */ jsxs("span", { "data-testid": "scene-count", className: "tabular-nums", children: [
              scenes.length,
              " ",
              scenes.length === 1 ? "cena" : "cenas"
            ] }),
            /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" }),
            /* @__PURE__ */ jsxs("span", { className: "font-mono tabular-nums", children: [
              "Total ",
              formatTimecode(totalDuration)
            ] })
          ] }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: onAddScene,
              className: "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#F2ECE0] bg-[#24201C] hover:bg-[#302B26] border border-[#38322C] rounded transition-colors whitespace-nowrap cursor-pointer",
              children: [
                /* @__PURE__ */ jsx(Plus, { className: "w-3.5 h-3.5 text-[#D1A95A]", "aria-hidden": "true" }),
                "Nova cena"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: stripRef,
            className: "flex-1 overflow-x-auto overflow-y-hidden px-4 py-2 flex items-center gap-3",
            children: scenes.map((scene, idx) => {
              const isSelected = idx === activeSceneIndex;
              return /* @__PURE__ */ jsxs(
                "div",
                {
                  "data-testid": `storyboard-scene-${idx}`,
                  "data-active": isSelected ? "true" : "false",
                  className: `studio-storyboard-card w-[188px] shrink-0 rounded-md border flex flex-col overflow-hidden transition-colors ${isSelected ? "border-[#C84332] bg-[#221D1A]" : "border-[#2A2622] bg-[#1A1815] hover:border-[#423B34]"}`,
                  children: [
                    /* @__PURE__ */ jsxs(
                      "button",
                      {
                        type: "button",
                        onClick: () => onSelectScene(idx),
                        className: "relative block text-left w-full p-1.5 pb-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84332]",
                        "aria-label": `Selecionar cena ${idx + 1}: ${scene.name}`,
                        children: [
                          /* @__PURE__ */ jsxs("div", { className: "relative", children: [
                            /* @__PURE__ */ jsx(
                              SceneThumbnail,
                              {
                                scene,
                                sampleTime: scene.presetId === "chapter-opening" || scene.presetId === "chapter-opening-part2" ? 2.1 : 2.3,
                                className: "h-[60px] object-cover"
                              }
                            ),
                            /* @__PURE__ */ jsxs("span", { className: "absolute bottom-1 right-1 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-[#F5EFE2] bg-black/75 rounded", children: [
                              scene.duration.toFixed(1),
                              "s"
                            ] })
                          ] }),
                          /* @__PURE__ */ jsx("div", { className: "mt-1 flex items-center justify-between gap-1", children: /* @__PURE__ */ jsxs("span", { className: "text-[11px] font-medium text-[#EFE8DB] truncate", children: [
                            String(idx + 1).padStart(2, "0"),
                            ". ",
                            scene.name
                          ] }) })
                        ]
                      }
                    ),
                    isSelected && /* @__PURE__ */ jsxs("div", { className: "studio-scene-controls px-1.5 py-1 bg-[#141210] border-t border-[#26221E] flex items-center justify-between gap-1", children: [
                      /* @__PURE__ */ jsx(
                        "select",
                        {
                          "aria-label": `Transi\xE7\xE3o ap\xF3s cena ${idx + 1}`,
                          value: scene.transition,
                          onChange: (e) => onChangeTransition(idx, e.target.value),
                          className: "bg-transparent text-[10px] text-[#9E9485] hover:text-[#E8DFCE] focus:outline-none max-w-[92px] truncate cursor-pointer",
                          children: TRANSITION_TYPES.map((tr) => /* @__PURE__ */ jsx("option", { value: tr.id, className: "bg-[#181614] text-[#ECE5D8]", children: tr.name }, tr.id))
                        }
                      ),
                      /* @__PURE__ */ jsxs("div", { className: "studio-scene-controls-buttons flex items-center gap-0.5 shrink-0", children: [
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "button",
                            disabled: idx === 0,
                            onClick: () => onMoveScene(idx, idx - 1),
                            "aria-label": `Mover cena ${idx + 1} para esquerda`,
                            className: "p-1 text-[#8E8475] hover:text-[#F2ECE0] disabled:opacity-30 cursor-pointer disabled:cursor-default",
                            children: /* @__PURE__ */ jsx(ArrowLeft, { className: "w-3 h-3", "aria-hidden": "true" })
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "button",
                            disabled: idx === scenes.length - 1,
                            onClick: () => onMoveScene(idx, idx + 1),
                            "aria-label": `Mover cena ${idx + 1} para direita`,
                            className: "p-1 text-[#8E8475] hover:text-[#F2ECE0] disabled:opacity-30 cursor-pointer disabled:cursor-default",
                            children: /* @__PURE__ */ jsx(ArrowRight, { className: "w-3 h-3", "aria-hidden": "true" })
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "button",
                            onClick: () => onDuplicateScene(idx),
                            "aria-label": `Duplicar cena ${idx + 1}`,
                            className: "p-1 text-[#8E8475] hover:text-[#F2ECE0] cursor-pointer",
                            children: /* @__PURE__ */ jsx(Copy, { className: "w-3 h-3", "aria-hidden": "true" })
                          }
                        ),
                        /* @__PURE__ */ jsx(
                          "button",
                          {
                            type: "button",
                            disabled: scenes.length <= 1,
                            onClick: () => onRemoveScene(idx),
                            "aria-label": `Excluir cena ${idx + 1}`,
                            className: "p-1 text-[#8E8475] hover:text-[#E25A48] disabled:opacity-30 cursor-pointer disabled:cursor-default",
                            children: /* @__PURE__ */ jsx(Trash2, { className: "w-3 h-3", "aria-hidden": "true" })
                          }
                        )
                      ] })
                    ] })
                  ]
                },
                scene.id
              );
            })
          }
        )
      ]
    }
  );
});
export {
  StoryboardTimeline
};
