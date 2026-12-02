import { createSceneId } from "./presets.js";
const TRANSITION_DURATION_SECONDS = 0.85;
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
function easeOutQuart(t) {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}
function computeStagedDrawStages(localTime, enabled, drawDuration = 3.2) {
  if (!enabled) {
    return { active: false, overall: 1, sketch: 1, wash: 1, detail: 1, finish: 1 };
  }
  const safeDur = clamp(drawDuration || 3.2, 1.2, 8);
  const overall = clamp(localTime / safeDur, 0, 1);
  if (overall >= 0.999) {
    return { active: false, overall: 1, sketch: 1, wash: 1, detail: 1, finish: 1 };
  }
  const sketch = clamp(0.2 + easeOutQuart(clamp(overall / 0.34, 0, 1)) * 0.8, 0.2, 1);
  const wash = easeInOutCubic(clamp((overall - 0.12) / 0.44, 0, 1));
  const detail = easeInOutCubic(clamp((overall - 0.28) / 0.56, 0, 1));
  const finish = easeOutQuart(clamp((overall - 0.68) / 0.32, 0, 1));
  return {
    active: true,
    overall,
    sketch,
    wash,
    detail,
    finish
  };
}
function getTotalDuration(scenes) {
  return scenes.reduce((sum, s) => sum + Math.max(1, s.duration), 0);
}
function getSceneStartTime(scenes, targetIndex) {
  let acc = 0;
  const clampedIndex = clamp(targetIndex, 0, Math.max(0, scenes.length - 1));
  for (let i = 0; i < clampedIndex; i += 1) {
    acc += Math.max(1, scenes[i].duration);
  }
  return acc;
}
function resolvePlaybackFrame(scenes, globalTime) {
  if (scenes.length === 0) {
    return {
      sceneIndex: 0,
      localTime: 0,
      sceneProgress: 0,
      nextSceneIndex: null,
      transitionProgress: 0
    };
  }
  const total = getTotalDuration(scenes);
  const safeTime = total > 0 ? (globalTime % total + total) % total : 0;
  let cursor = 0;
  for (let i = 0; i < scenes.length; i += 1) {
    const dur = Math.max(1, scenes[i].duration);
    if (safeTime < cursor + dur || i === scenes.length - 1) {
      const localTime = clamp(safeTime - cursor, 0, dur);
      const sceneProgress = dur > 0 ? localTime / dur : 0;
      const transDur = Math.min(TRANSITION_DURATION_SECONDS, dur * 0.35);
      const hasNext = scenes.length > 1 && scenes[i].transition !== "cut";
      const remaining = dur - localTime;
      const inTransition = hasNext && remaining < transDur;
      const nextSceneIndex = inTransition ? (i + 1) % scenes.length : null;
      const transitionProgress = inTransition ? clamp(1 - remaining / transDur, 0, 1) : 0;
      return {
        sceneIndex: i,
        localTime,
        sceneProgress,
        nextSceneIndex,
        transitionProgress
      };
    }
    cursor += dur;
  }
  return {
    sceneIndex: 0,
    localTime: 0,
    sceneProgress: 0,
    nextSceneIndex: null,
    transitionProgress: 0
  };
}
function computeCameraTransform(camera, localTime, duration, lightningFlash = 0) {
  const safeDur = Math.max(1, duration);
  const progress = clamp(localTime * camera.speed / safeDur, 0, 1.5);
  const eased = easeInOutCubic(Math.min(1, progress));
  const amp = clamp(camera.intensity, 0, 1);
  let x = 0;
  let y = 0;
  let scale = 1.02;
  let rotation = 0;
  let shakeX = 0;
  let shakeY = 0;
  switch (camera.preset) {
    case "pan-scroll": {
      x = (-0.085 + eased * 0.17) * amp;
      y = Math.sin(localTime * 0.65) * 8e-3 * amp;
      scale = 1.06 + amp * 0.04;
      break;
    }
    case "push-in": {
      scale = 1 + eased * 0.18 * amp;
      x = Math.sin(localTime * 0.4) * 0.012 * amp;
      y = -eased * 0.02 * amp;
      break;
    }
    case "pull-back": {
      scale = 1 + (1 - eased) * 0.18 * amp;
      x = Math.cos(localTime * 0.35) * 0.01 * amp;
      y = (1 - eased) * 0.025 * amp;
      break;
    }
    case "tilt-descent": {
      y = (-0.07 + eased * 0.14) * amp;
      scale = 1.08 + amp * 0.05;
      x = Math.sin(localTime * 0.5) * 0.01 * amp;
      break;
    }
    case "cinematic-drift": {
      x = Math.sin(localTime * 0.55 * camera.speed) * 0.035 * amp;
      y = Math.cos(localTime * 0.42 * camera.speed) * 0.022 * amp;
      scale = 1.04 + Math.sin(localTime * 0.35 * camera.speed) * 0.025 * amp;
      rotation = Math.sin(localTime * 0.3) * 6e-3 * amp;
      break;
    }
    case "impact-shake": {
      scale = 1.04 + eased * 0.11 * amp;
      const tremor = (Math.sin(localTime * 27) * 0.5 + Math.cos(localTime * 43) * 0.5) * 8e-3 * amp;
      shakeX = tremor;
      shakeY = Math.sin(localTime * 34) * 7e-3 * amp;
      rotation = Math.sin(localTime * 19) * 4e-3 * amp;
      break;
    }
  }
  if (lightningFlash > 0.05) {
    shakeX += Math.sin(localTime * 68) * 0.012 * lightningFlash;
    shakeY += Math.cos(localTime * 57) * 0.01 * lightningFlash;
  }
  return { x, y, scale, rotation, shakeX, shakeY };
}
function computeLayerMotion(layer, localTime, camera, mouseOffset) {
  const depthFactor = layer.depth;
  let offsetX = layer.x - camera.x * depthFactor + mouseOffset.x * 0.03 * depthFactor;
  let offsetY = layer.y - camera.y * depthFactor + mouseOffset.y * 0.02 * depthFactor;
  let scale = layer.scale * (1 + (camera.scale - 1) * (0.4 + depthFactor * 0.6));
  let rotation = camera.rotation * Math.min(1.2, depthFactor);
  let opacity = layer.opacity;
  let revealProgress = 1;
  switch (layer.animation) {
    case "breathe": {
      const wave = Math.sin(localTime * 1.4);
      scale *= 1 + wave * 0.014;
      offsetY += wave * 5e-3;
      break;
    }
    case "glide": {
      offsetX += Math.sin(localTime * 0.7) * 0.028;
      offsetY += Math.sin(localTime * 1.35) * 0.016;
      rotation += Math.cos(localTime * 0.9) * 0.02;
      break;
    }
    case "sway-wind": {
      const gust = Math.sin(localTime * 2.1) * 0.65 + Math.sin(localTime * 4.3) * 0.35;
      rotation += gust * 0.026;
      offsetX += gust * 0.012;
      break;
    }
    case "shadow-pulse": {
      const pulse = Math.sin(localTime * 2.4);
      scale *= 1 + pulse * 0.028;
      opacity = clamp(layer.opacity * (0.86 + pulse * 0.14), 0, 1);
      break;
    }
    case "scroll-drift": {
      offsetX += Math.sin(localTime * 0.35) * 0.045;
      break;
    }
    case "brush-reveal": {
      revealProgress = easeOutQuart(clamp(localTime / 1.4, 0, 1));
      opacity = layer.opacity * revealProgress;
      break;
    }
    case "none":
    default:
      break;
  }
  return {
    offsetX: offsetX + camera.shakeX * depthFactor,
    offsetY: offsetY + camera.shakeY * depthFactor,
    scale,
    rotation,
    opacity,
    revealProgress
  };
}
function cloneSceneWithNewIds(scene, nameSuffix = "") {
  return {
    ...scene,
    id: createSceneId("scene"),
    name: nameSuffix ? `${scene.name}${nameSuffix}` : scene.name,
    camera: { ...scene.camera },
    effects: { ...scene.effects },
    text: {
      ...scene.text,
      dialogue: scene.text.dialogue ? scene.text.dialogue.map((line) => ({ ...line })) : void 0
    },
    layers: scene.layers.map((layer) => ({
      ...layer,
      id: createSceneId("layer")
    }))
  };
}
function addSceneToStoryboard(scenes, newScene) {
  return [...scenes, newScene];
}
function duplicateSceneInStoryboard(scenes, index) {
  if (index < 0 || index >= scenes.length) return scenes;
  const copy = cloneSceneWithNewIds(scenes[index], " (C\xF3pia)");
  const next = [...scenes];
  next.splice(index + 1, 0, copy);
  return next;
}
function removeSceneFromStoryboard(scenes, index) {
  if (scenes.length <= 1 || index < 0 || index >= scenes.length) return scenes;
  return scenes.filter((_, idx) => idx !== index);
}
function reorderSceneInStoryboard(scenes, fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= scenes.length || toIndex >= scenes.length) {
    return scenes;
  }
  const next = [...scenes];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
function updateLayerInScene(scene, layerId, patch) {
  return {
    ...scene,
    layers: scene.layers.map((l) => l.id === layerId ? { ...l, ...patch } : l)
  };
}
function addCustomImageLayerToScene(scene, name, imageUrl) {
  const newLayer = {
    id: createSceneId("custom"),
    name: name || "Arte Importada",
    kind: "custom-image",
    visible: true,
    depth: 0.85,
    opacity: 1,
    x: 0,
    y: 0,
    scale: 0.85,
    animation: "breathe",
    blendMode: "multiply",
    customImageUrl: imageUrl
  };
  return {
    ...scene,
    layers: [...scene.layers, newLayer]
  };
}
function formatTimecode(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor(safe * 10 % 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}
function resolveActiveDialogueCue(textConfig, localTime, duration) {
  const validLines = (textConfig.dialogue ?? []).map((line) => ({
    speaker: line.speaker?.trim() ?? "",
    text: line.text.trim()
  })).filter((line) => line.text.length > 0);
  if (validLines.length === 0) {
    const fallback = textConfig.subtitle.trim();
    if (!fallback) return null;
    return {
      speaker: "",
      text: fallback,
      cueAlpha: 1,
      cueIndex: 0,
      totalCues: 1
    };
  }
  if (validLines.length === 1) {
    return {
      speaker: validLines[0].speaker,
      text: validLines[0].text,
      cueAlpha: 1,
      cueIndex: 0,
      totalCues: 1
    };
  }
  const safeDur = Math.max(1.5, duration);
  const clampedTime = clamp(localTime, 0, safeDur);
  const weights = validLines.map((l) => Math.max(24, l.text.length + 14));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let cursor = 0;
  for (let i = 0; i < validLines.length; i += 1) {
    const segDur = weights[i] / totalWeight * safeDur;
    const isLast = i === validLines.length - 1;
    if (clampedTime < cursor + segDur || isLast) {
      const segLocal = clamp(clampedTime - cursor, 0, segDur);
      const fadeWindow = Math.min(0.22, segDur * 0.14);
      const fadeIn = i === 0 ? 1 : clamp(segLocal / Math.max(0.05, fadeWindow), 0, 1);
      const fadeOut = isLast ? 1 : clamp((segDur - segLocal) / Math.max(0.05, fadeWindow), 0, 1);
      return {
        speaker: validLines[i].speaker,
        text: validLines[i].text,
        cueAlpha: easeInOutCubic(Math.min(fadeIn, fadeOut)),
        cueIndex: i,
        totalCues: validLines.length
      };
    }
    cursor += segDur;
  }
  const last = validLines[validLines.length - 1];
  return {
    speaker: last.speaker,
    text: last.text,
    cueAlpha: 1,
    cueIndex: validLines.length - 1,
    totalCues: validLines.length
  };
}
export {
  TRANSITION_DURATION_SECONDS,
  addCustomImageLayerToScene,
  addSceneToStoryboard,
  clamp,
  cloneSceneWithNewIds,
  computeCameraTransform,
  computeLayerMotion,
  computeStagedDrawStages,
  duplicateSceneInStoryboard,
  easeInOutCubic,
  easeOutQuart,
  formatTimecode,
  getSceneStartTime,
  getTotalDuration,
  removeSceneFromStoryboard,
  reorderSceneInStoryboard,
  resolveActiveDialogueCue,
  resolvePlaybackFrame,
  updateLayerInScene
};
