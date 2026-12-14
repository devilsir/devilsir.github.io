import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { startTransition, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  X
} from "lucide-react";
import { captureCanvasPng } from "../engine/exporter.js";
import { createSceneVoicePlayer, voiceClips } from "../engine/sceneAudio.js";
import { renderSceneWithTransition, renderSingleScene } from "../engine/renderer.js";
import {
  formatTimecode,
  getSceneStartTime,
  getTotalDuration,
  resolvePlaybackFrame
} from "../engine/timeline.js";
function StageViewport({
  scenes,
  activeSceneIndex,
  nextSceneForPreview,
  previewFx,
  isPreviewPinned,
  isPlaying,
  playMode,
  seekVersion,
  seekTargetSeconds,
  onTogglePlay,
  onPlayFullSequence,
  onChangePlayMode,
  onSelectSceneIndex,
  onScrubTime,
  onApplyPreviewFx,
  onCancelPreviewFx
}) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const timecodeRef = useRef(null);
  const scrubberRef = useRef(null);
  const [mouseParallax, setMouseParallax] = useState(true);
  const [snapshotFlash, setSnapshotFlash] = useState(false);
  const scenesRef = useRef(scenes);
  const activeIndexRef = useRef(activeSceneIndex);
  const nextPreviewSceneRef = useRef(nextSceneForPreview);
  const previewFxRef = useRef(previewFx);
  const isPreviewPinnedRef = useRef(isPreviewPinned);
  const previewStartTsRef = useRef(performance.now());
  const isPlayingRef = useRef(isPlaying);
  const playModeRef = useRef(playMode);
  const mouseParallaxRef = useRef(mouseParallax);
  const onSelectSceneRef = useRef(onSelectSceneIndex);
  scenesRef.current = scenes;
  activeIndexRef.current = activeSceneIndex;
  nextPreviewSceneRef.current = nextSceneForPreview;
  if (previewFxRef.current?.id !== previewFx?.id) {
    previewStartTsRef.current = performance.now();
  }
  previewFxRef.current = previewFx;
  isPreviewPinnedRef.current = isPreviewPinned;
  isPlayingRef.current = isPlaying;
  playModeRef.current = playMode;
  mouseParallaxRef.current = mouseParallax;
  onSelectSceneRef.current = onSelectSceneIndex;
  const currentTimeRef = useRef(0);
  const lastSyncedSceneIdxRef = useRef(activeSceneIndex);
  const appliedSeekVersionRef = useRef(seekVersion);
  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const mouseSmoothRef = useRef({ x: 0, y: 0 });
  const activeParallaxPointerRef = useRef(null);
  const voicePlayerRef = useRef(null);
  const forceRedrawRef = useRef(true);
  if (appliedSeekVersionRef.current !== seekVersion) {
    appliedSeekVersionRef.current = seekVersion;
    currentTimeRef.current = seekTargetSeconds;
    lastSyncedSceneIdxRef.current = activeSceneIndex;
    forceRedrawRef.current = true;
  }
  useEffect(() => {
    forceRedrawRef.current = true;
    const list = scenesRef.current;
    const mode = playModeRef.current;
    const idx = Math.min(activeIndexRef.current, Math.max(0, list.length - 1));
    const cur = list[idx];
    if (cur) {
      const totalDur = mode === "sequence" ? getTotalDuration(list) : Math.max(1, cur.duration);
      const clampedTime = Math.min(Math.max(0, currentTimeRef.current), totalDur);
      currentTimeRef.current = clampedTime;
      if (timecodeRef.current) {
        timecodeRef.current.textContent = `${formatTimecode(clampedTime)} / ${formatTimecode(totalDur)}`;
      }
      if (scrubberRef.current) {
        scrubberRef.current.max = String(totalDur);
        scrubberRef.current.value = String(clampedTime);
      }
    }
  }, [seekVersion, scenes, playMode]);
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const voicePlayer = createSceneVoicePlayer();
    voicePlayerRef.current = voicePlayer;
    const handleFirstGesture = () => {
      voicePlayer.unlock();
    };
    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });
    let stageVisible = true;
    const observer = new IntersectionObserver(([entry]) => {
      stageVisible = entry.isIntersecting;
      if (!stageVisible) voicePlayer.clear();
      else forceRedrawRef.current = true;
    });
    observer.observe(stageRef.current);
    Promise.all([document.fonts.load('700 20px "Cinzel"'), document.fonts.load('italic 600 20px "Cormorant Garamond"')])
      .then(() => { forceRedrawRef.current = true; }).catch(() => {});
    const handleVisibility = () => { if (document.hidden) voicePlayer.clear(); };
    document.addEventListener("visibilitychange", handleVisibility);
    let lastHudUpdate = 0;
    let lastDrawnSceneRef = null;
    let lastDrawnPreviewId = null;
    let lastDrawnMode = playModeRef.current;
    let lastDrawnTime = -1;
    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1e3));
      lastTs = now;
      const list = scenesRef.current;
      const mode = playModeRef.current;
      const idx = Math.min(activeIndexRef.current, Math.max(0, list.length - 1));
      const activeScene2 = list[idx];
      const activePreview = previewFxRef.current;
      if (!activeScene2 || !stageVisible || document.hidden) return;
      const totalDur = mode === "sequence" ? getTotalDuration(list) : Math.max(1, activeScene2.duration);
      if (isPlayingRef.current && !activePreview) {
        currentTimeRef.current = (currentTimeRef.current + dt) % totalDur;
      } else if (currentTimeRef.current > totalDur) {
        currentTimeRef.current = totalDur;
      }
      const frame = mode === "sequence" && !activePreview ? resolvePlaybackFrame(list, currentTimeRef.current) : null;
      voicePlayer.sync(frame ? list[frame.sceneIndex] : activeScene2, frame?.localTime ?? currentTimeRef.current,
        isPlayingRef.current && !mutedRef.current && !activePreview);
      const target = mouseParallaxRef.current ? mouseTargetRef.current : { x: 0, y: 0 };
      const prevMouseX = mouseSmoothRef.current.x;
      const prevMouseY = mouseSmoothRef.current.y;
      mouseSmoothRef.current.x += (target.x - mouseSmoothRef.current.x) * 0.14;
      mouseSmoothRef.current.y += (target.y - mouseSmoothRef.current.y) * 0.14;
      const mouseMoved = Math.abs(mouseSmoothRef.current.x - prevMouseX) > 8e-4 || Math.abs(mouseSmoothRef.current.y - prevMouseY) > 8e-4;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        if (activePreview) {
          const liveAnimate = !isPreviewPinnedRef.current || isPlayingRef.current;
          const needsPreviewDraw = liveAnimate || forceRedrawRef.current || mouseMoved || lastDrawnPreviewId !== activePreview.id || lastDrawnSceneRef !== activeScene2 || Math.abs(lastDrawnTime - currentTimeRef.current) > 5e-4;
          if (needsPreviewDraw) {
            forceRedrawRef.current = false;
            lastDrawnPreviewId = activePreview.id;
            lastDrawnSceneRef = activeScene2;
            lastDrawnMode = mode;
            lastDrawnTime = currentTimeRef.current;
            const elapsed = liveAnimate ? (now - previewStartTsRef.current) / 1e3 : 1.35;
            const previewScene = activePreview.applyToScene(activeScene2);
            if (activePreview.previewMode === "transition" && activePreview.transitionType) {
              const cycle = liveAnimate ? elapsed % 2.6 / 2.6 : 0.52;
              const prog = liveAnimate ? Math.min(1, Math.max(0, (cycle - 0.1) / 0.78)) : 0.54;
              renderSceneWithTransition(
                ctx,
                canvas.width,
                canvas.height,
                previewScene,
                1.4 + elapsed * 0.45,
                nextPreviewSceneRef.current,
                prog,
                { mouseOffset: mouseSmoothRef.current }
              );
            } else {
              const isStagedFx = activePreview.id === "fx-staged-draw";
              const drawLoopDur = (previewScene.effects.stagedDrawDuration ?? 3.4) + 1.3;
              const previewTime = isStagedFx ? liveAnimate ? elapsed % drawLoopDur : 1.85 : liveAnimate ? (currentTimeRef.current + elapsed) % Math.max(2, previewScene.duration) : Math.max(1.8, currentTimeRef.current);
              renderSingleScene(
                ctx,
                canvas.width,
                canvas.height,
                previewScene,
                previewTime,
                { mouseOffset: mouseSmoothRef.current }
              );
            }
          }
        } else {
          const needsDraw = isPlayingRef.current || forceRedrawRef.current || mouseMoved || lastDrawnPreviewId !== null || lastDrawnMode !== mode || lastDrawnSceneRef !== activeScene2 || Math.abs(lastDrawnTime - currentTimeRef.current) > 5e-4;
          if (needsDraw) {
            forceRedrawRef.current = false;
            lastDrawnPreviewId = null;
            lastDrawnMode = mode;
            lastDrawnTime = currentTimeRef.current;
            if (mode === "sequence") {
              const res = frame;
              const curScene = list[res.sceneIndex];
              const nextScene = res.nextSceneIndex !== null ? list[res.nextSceneIndex] : null;
              lastDrawnSceneRef = curScene;
              renderSceneWithTransition(
                ctx,
                canvas.width,
                canvas.height,
                curScene,
                res.localTime,
                nextScene,
                res.transitionProgress,
                { mouseOffset: mouseSmoothRef.current }
              );
              if (res.sceneIndex !== lastSyncedSceneIdxRef.current) {
                lastSyncedSceneIdxRef.current = res.sceneIndex;
                startTransition(() => {
                  onSelectSceneRef.current(res.sceneIndex);
                });
              }
            } else {
              lastSyncedSceneIdxRef.current = idx;
              lastDrawnSceneRef = activeScene2;
              renderSingleScene(
                ctx,
                canvas.width,
                canvas.height,
                activeScene2,
                currentTimeRef.current,
                { mouseOffset: mouseSmoothRef.current }
              );
            }
          }
        }
      }
      if (now - lastHudUpdate > 85) {
        lastHudUpdate = now;
        if (timecodeRef.current) {
          timecodeRef.current.textContent = `${formatTimecode(currentTimeRef.current)} / ${formatTimecode(totalDur)}`;
        }
        if (scrubberRef.current) {
          scrubberRef.current.max = String(totalDur);
          scrubberRef.current.value = String(currentTimeRef.current);
        }
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
      voicePlayer.clear();
      voicePlayerRef.current = null;
    };
  }, []);
  const activeScene = scenes[activeSceneIndex] ?? scenes[0];
  const displayDuration = playMode === "sequence" ? getTotalDuration(scenes) : Math.max(1, activeScene?.duration ?? 6);
  const updateParallaxFromClientPoint = (targetEl, clientX, clientY) => {
    const rect = targetEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
    mouseTargetRef.current = { x: nx, y: ny };
  };
  const handleMouseMove = (e) => {
    if (!mouseParallax) return;
    updateParallaxFromClientPoint(e.currentTarget, e.clientX, e.clientY);
  };
  const handleMouseLeave = () => {
    if (activeParallaxPointerRef.current === null) {
      mouseTargetRef.current = { x: 0, y: 0 };
    }
  };
  const handlePointerDown = (e) => {
    voicePlayerRef.current?.unlock();
    if (!mouseParallax || e.pointerType === "mouse") return;
    if (e.target instanceof Element && e.target.closest("button, a, input, select")) return;
    activeParallaxPointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events.
    }
    updateParallaxFromClientPoint(e.currentTarget, e.clientX, e.clientY);
  };
  const handlePointerMove = (e) => {
    if (!mouseParallax || e.pointerType === "mouse") return;
    if (activeParallaxPointerRef.current !== e.pointerId) return;
    updateParallaxFromClientPoint(e.currentTarget, e.clientX, e.clientY);
  };
  const handlePointerEnd = (e) => {
    if (activeParallaxPointerRef.current !== e.pointerId) return;
    activeParallaxPointerRef.current = null;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors.
    }
    mouseTargetRef.current = { x: 0, y: 0 };
  };
  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas || !activeScene) return;
    const safeName = activeScene.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    captureCanvasPng(canvas, `${safeName || "sumimotion-quadro"}.png`);
    setSnapshotFlash(true);
    setTimeout(() => setSnapshotFlash(false), 320);
  };
  const handleStepScene = (delta) => {
    if (scenes.length <= 1) return;
    const nextIdx = (activeSceneIndex + delta + scenes.length) % scenes.length;
    onSelectSceneIndex(nextIdx);
    const nextTime = playMode === "sequence" ? getSceneStartTime(scenes, nextIdx) : 0;
    onScrubTime(nextTime);
  };
  return /* @__PURE__ */ jsxs(
    "section",
    {
      "aria-label": "Palco de visualiza\xE7\xE3o da anima\xE7\xE3o",
      ref: stageRef,
      className: "studio-stage flex-1 min-w-0 min-h-0 flex flex-col bg-[#0F0E0D]",
      children: [
        jsx("h2", { className: "studio-scene-heading", children: activeScene?.name }),
        /* @__PURE__ */ jsx("div", { className: "studio-stage-frame flex-1 min-h-0 flex items-center justify-center p-4 lg:p-5 overflow-hidden", children: /* @__PURE__ */ jsxs(
          "div",
          {
            onMouseMove: handleMouseMove,
            onMouseLeave: handleMouseLeave,
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: handlePointerEnd,
            onPointerCancel: handlePointerEnd,
            onLostPointerCapture: handlePointerEnd,
            className: `studio-canvas-wrap relative w-full max-w-[960px] max-h-full aspect-video rounded-md overflow-hidden border border-[#2C2824] bg-[#0B0A09] shadow-2xl ${mouseParallax ? "touch-parallax-active" : ""}`,
            children: [
              /* @__PURE__ */ jsx(
                "canvas",
                {
                  ref: canvasRef,
                  "data-testid": "stage-canvas",
                  width: 960,
                  height: 540,
                  className: "block w-full h-full object-contain"
                }
              ),
              previewFx && /* @__PURE__ */ jsxs(
                "div",
                {
                  "data-testid": "fx-preview-banner",
                  className: "absolute top-3 inset-x-3 flex items-center justify-between gap-3 px-3.5 py-2 rounded-md bg-[#161412]/95 border border-[#473E35] shadow-lg",
                  children: [
                    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex items-center gap-2.5", children: [
                      /* @__PURE__ */ jsx(
                        "span",
                        {
                          "aria-hidden": "true",
                          className: "w-2 h-2 rounded-full shrink-0",
                          style: { backgroundColor: previewFx.accentHex }
                        }
                      ),
                      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                        /* @__PURE__ */ jsxs("div", { className: "text-xs font-semibold text-[#F5EFE2] truncate", children: [
                          "Pr\xE9-visualiza\xE7\xE3o ao vivo: ",
                          previewFx.name
                        ] }),
                        /* @__PURE__ */ jsxs("div", { className: "text-[11px] text-[#ACA293] truncate", children: [
                          previewFx.categoryLabel,
                          " \u2014 sua cena ainda n\xE3o foi alterada"
                        ] })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 shrink-0", children: [
                      /* @__PURE__ */ jsxs(
                        "button",
                        {
                          type: "button",
                          onClick: () => onApplyPreviewFx(previewFx),
                          className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#FAF6EE] bg-[#C84332] hover:bg-[#D94D3B] rounded transition-colors whitespace-nowrap cursor-pointer",
                          children: [
                            /* @__PURE__ */ jsx(Check, { className: "w-3 h-3", "aria-hidden": "true" }),
                            "Aplicar"
                          ]
                        }
                      ),
                      isPreviewPinned && /* @__PURE__ */ jsx(
                        "button",
                        {
                          type: "button",
                          onClick: onCancelPreviewFx,
                          "aria-label": "Fechar pr\xE9-visualiza\xE7\xE3o",
                          className: "p-1 text-[#B5AA9B] hover:text-[#FAF6EE] hover:bg-[#2A2520] rounded transition-colors cursor-pointer",
                          children: /* @__PURE__ */ jsx(X, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                        }
                      )
                    ] })
                  ]
                }
              ),
              snapshotFlash && /* @__PURE__ */ jsx(
                "div",
                {
                  "aria-hidden": "true",
                  className: "pointer-events-none absolute inset-0 bg-[#F5EFE2]/35 transition-opacity"
                }
              )
            ]
          }
        ) }),
        /* @__PURE__ */ jsxs("div", { className: "studio-transport shrink-0 bg-[#161412] border-t border-[#2A2622] px-4 py-2.5 space-y-2", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: scrubberRef,
                type: "range",
                "aria-label": "Linha do tempo da reprodu\xE7\xE3o",
                min: 0,
                max: displayDuration,
                step: 0.05,
                defaultValue: 0,
                onChange: (e) => {
                  const val = Number(e.target.value);
                  currentTimeRef.current = val;
                  forceRedrawRef.current = true;
                  onScrubTime(val);
                },
                className: "studio-slider flex-1"
              }
            ),
            /* @__PURE__ */ jsxs(
              "span",
              {
                ref: timecodeRef,
                "data-testid": "timecode-display",
                className: "font-mono text-xs tabular-nums text-[#CFC6B8] whitespace-nowrap shrink-0 w-[108px] text-right",
                children: [
                  "00:00.0 / ",
                  formatTimecode(displayDuration)
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
                jsx("button",{type:"button",className:"studio-play-all",onClick:()=>{voicePlayerRef.current?.unlock();onPlayFullSequence();},children:"Reproduzir tudo"}),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleStepScene(-1),
                  "aria-label": "Cena anterior",
                  className: "p-2 rounded-md text-[#B8AEA0] hover:text-[#F5EFE2] hover:bg-[#25211E] transition-colors cursor-pointer",
                  children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-4 h-4", "aria-hidden": "true" })
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    voicePlayerRef.current?.unlock();
                    onTogglePlay();
                  },
                  "aria-label": isPlaying ? "Pausar anima\xE7\xE3o" : "Reproduzir anima\xE7\xE3o",
                  className: "inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#FAF6EE] bg-[#292420] hover:bg-[#352F2A] border border-[#3E3731] rounded-md transition-colors whitespace-nowrap cursor-pointer",
                  children: isPlaying ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    /* @__PURE__ */ jsx(Pause, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                    "Pausar"
                  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                    /* @__PURE__ */ jsx(Play, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                    "Reproduzir"
                  ] })
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleStepScene(1),
                  "aria-label": "Pr\xF3xima cena",
                  className: "p-2 rounded-md text-[#B8AEA0] hover:text-[#F5EFE2] hover:bg-[#25211E] transition-colors cursor-pointer",
                  children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4", "aria-hidden": "true" })
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  onClick: () => onScrubTime(
                    playMode === "sequence" ? getSceneStartTime(scenes, activeSceneIndex) : 0
                  ),
                  "aria-label": "Reiniciar cena do in\xEDcio",
                  className: "p-2 rounded-md text-[#B8AEA0] hover:text-[#F5EFE2] hover:bg-[#25211E] transition-colors cursor-pointer",
                  children: /* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5", "aria-hidden": "true" })
                }
              )
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center flex-wrap gap-2 text-xs", children: [
              (playMode === "sequence" ? scenes.some((scene) => voiceClips(scene).length > 0) : voiceClips(activeScene).length > 0) && jsx("button", {
                type: "button", className: "studio-button", onClick: () => { voicePlayerRef.current?.unlock(); setMuted((value) => !value); },
                "aria-label": "Silenciar vozes no palco", "aria-pressed": muted,
                title: muted ? "Ouvir vozes" : "Silenciar vozes",
                children: muted ? "Som mudo" : "Som ligado"
              }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center p-0.5 bg-[#11100F] border border-[#282420] rounded-md", children: [
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onChangePlayMode("scene"),
                    className: `inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${playMode === "scene" ? "bg-[#282420] text-[#F5EFE2]" : "text-[#968C7D] hover:text-[#ECE5D8]"}`,
                    children: [
                      /* @__PURE__ */ jsx(Repeat, { className: "w-3 h-3", "aria-hidden": "true" }),
                      "Cena Atual"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    type: "button",
                    onClick: () => onChangePlayMode("sequence"),
                    className: `px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${playMode === "sequence" ? "bg-[#282420] text-[#F5EFE2]" : "text-[#968C7D] hover:text-[#ECE5D8]"}`,
                    children: [
                      "Storyboard (",
                      scenes.length,
                      ")"
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: () => setMouseParallax((v) => !v),
                  "aria-pressed": mouseParallax,
                  className: `inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${mouseParallax ? "border-[#54493C] bg-[#24201C] text-[#E8DFCE]" : "border-[#2A2622] bg-transparent text-[#8F8577] hover:text-[#DDD4C4]"}`,
                  children: [
                    /* @__PURE__ */ jsx(Compass, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                    "Parallax"
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  onClick: handleSnapshot,
                  className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-[#DFD6C7] hover:text-[#FAF6EE] bg-[#211E1B] hover:bg-[#2C2723] border border-[#322D28] rounded-md transition-colors whitespace-nowrap cursor-pointer",
                  children: [
                    /* @__PURE__ */ jsx(Camera, { className: "w-3.5 h-3.5", "aria-hidden": "true" }),
                    "PNG"
                  ]
                }
              )
            ] })
          ] })
        ] })
      ]
    }
  );
}
export {
  StageViewport
};
