import { jsx, jsxs } from "react/jsx-runtime";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Check, Eye } from "lucide-react";
import { renderSceneWithTransition, renderSingleScene } from "../engine/renderer.js";
const FxPreviewCard = memo(function FxPreviewCard2({
  item,
  baseScene,
  nextScene,
  isPinned,
  isApplied,
  onHoverStart,
  onHoverEnd,
  onTogglePin,
  onApply
}) {
  const cardRef = useRef(null);
  const canvasRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchPlaying, setIsTouchPlaying] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const previewScene = useMemo(() => item.applyToScene(baseScene), [item, baseScene]);
  const isAnimating = isHovered || isTouchPlaying;
  useEffect(() => {
    if (!isInView && isTouchPlaying) setIsTouchPlaying(false);
  }, [isInView, isTouchPlaying]);
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInView(entry.isIntersecting);
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!isInView && !isAnimating) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const drawFrame = (tSec, transitionProg) => {
      if (item.previewMode === "transition" && item.transitionType) {
        renderSceneWithTransition(
          ctx,
          canvas.width,
          canvas.height,
          previewScene,
          tSec,
          nextScene,
          transitionProg
        );
      } else {
        renderSingleScene(ctx, canvas.width, canvas.height, previewScene, tSec);
      }
    };
    const isStagedDrawFx = item.id === "fx-staged-draw";
    const isColorBloomFx = item.id === "fx-color-bloom";
    if (!isAnimating) {
      const idleSampleTime = item.id === "fx-staged-draw" ? 1.85 : item.id === "fx-color-bloom" ? 1.05 : item.id === "fx-monsoon-lightning" ? 1.28 : item.id === "fx-ink-crack-shockwave" ? 1.7 : item.id === "fx-golden-ribbon" ? 1.9 : item.id === "fx-brush-frame" ? 1.35 : 2.3;
      const raf = requestAnimationFrame(() => drawFrame(idleSampleTime, 0.54));
      return () => cancelAnimationFrame(raf);
    }
    let rafId = 0;
    let lastDraw = 0;
    const startTs = performance.now();
    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (now - lastDraw < 56) return;
      lastDraw = now;
      const elapsed = (now - startTs) / 1e3;
      if (item.previewMode === "transition") {
        const cycle = elapsed % 2.2 / 2.2;
        const prog = Math.min(1, Math.max(0, (cycle - 0.1) / 0.78));
        drawFrame(1.4 + elapsed * 0.4, prog);
      } else if (isStagedDrawFx) {
        const dur = (previewScene.effects.stagedDrawDuration ?? 3.4) + 1.2;
        drawFrame(elapsed % dur, 0);
      } else if (isColorBloomFx) {
        drawFrame(elapsed % 3.4, 0);
      } else {
        drawFrame((1.1 + elapsed) % Math.max(2, previewScene.duration), 0);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, isAnimating, item, previewScene, nextScene]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: cardRef,
      onMouseEnter: () => {
        if (typeof window !== "undefined" && !window.matchMedia?.("(hover: hover)").matches) return;
        setIsHovered(true);
        onHoverStart(item);
      },
      onMouseLeave: () => {
        if (typeof window !== "undefined" && !window.matchMedia?.("(hover: hover)").matches) return;
        setIsHovered(false);
        onHoverEnd(item);
      },
      className: `rounded-lg border transition-colors overflow-hidden ${isPinned ? "border-[#C84332] bg-[#221D1A]" : isHovered ? "border-[#4D4339] bg-[#201D1A]" : "border-[#2A2622] bg-[#1C1917]"}`,
      children: [
        /* @__PURE__ */ jsx("div", { className: "p-2 pb-0", children: /* @__PURE__ */ jsxs("div", { onClick: () => setIsTouchPlaying((v) => !v), title: "Toque para animar a pr\xE9via", className: "relative rounded overflow-hidden border border-[#2C2824] bg-[#121110] cursor-pointer", children: [
          /* @__PURE__ */ jsx(
            "canvas",
            {
              ref: canvasRef,
              width: 224,
              height: 126,
              "aria-label": `Pr\xE9via animada de ${item.name}`,
              className: "block w-full aspect-video object-cover"
            }
          ),
          isAnimating && /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E25542] shadow"
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxs("div", { className: "px-2.5 pt-2 pb-1.5", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 mb-0.5", children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                className: "text-[11px] font-medium truncate",
                style: { color: item.accentHex },
                children: item.categoryLabel
              }
            ),
            isApplied && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-0.5 text-[10px] font-medium text-[#D3B266] shrink-0", children: [
              /* @__PURE__ */ jsx(Check, { className: "w-3 h-3", "aria-hidden": "true" }),
              "Ativo"
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "text-xs font-semibold text-[#F3ECE0] truncate", children: item.name }),
          /* @__PURE__ */ jsx("p", { className: "text-[11px] text-[#9E9485] leading-snug mt-0.5 line-clamp-2", children: item.summary })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "studio-fx-actions px-2.5 pb-2 pt-1.5 flex items-center justify-between gap-1.5 border-t border-[#26221E]", children: [
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onTogglePin(item),
              "aria-pressed": isPinned,
              className: `inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${isPinned ? "bg-[#2E2620] text-[#F5EFE2] border border-[#5A4B3E]" : "text-[#B5AA9B] hover:text-[#F5EFE2] hover:bg-[#2A2622]"}`,
              children: [
                /* @__PURE__ */ jsx(Eye, { className: "w-3 h-3", "aria-hidden": "true" }),
                isPinned ? "No palco" : "Pr\xE9-visualizar"
              ]
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => onApply(item),
              className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#FAF6EE] bg-[#C84332] hover:bg-[#D94D3B] rounded transition-colors whitespace-nowrap cursor-pointer",
              children: "Aplicar"
            }
          )
        ] })
      ]
    }
  );
});
export {
  FxPreviewCard
};
