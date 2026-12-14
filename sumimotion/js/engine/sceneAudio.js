import { getDialogueTimings } from "./timeline.js";

const emptyClips = Object.freeze([]);
const wavPrefix = "data:audio/wav;base64,";
const clipGain = 0.85;
const fadeTime = 0.025;

export function sceneVoiceSources(scene) {
  const result = [{ id: "free", label: "Texto livre", text: "", start: 0 }];
  const subtitle = scene.text?.subtitle?.trim();
  if (subtitle) result.push({ id: "narration", label: "Narração da cena", text: subtitle, start: 0 });
  getDialogueTimings(scene.text ?? {}, scene.duration).forEach((cue, index) => {
    const label = cue.speaker ? "Fala " + (index + 1) + " · " + cue.speaker : "Fala " + (index + 1);
    result.push({ id: "line-" + cue.index, label, text: cue.text, start: cue.start, end: cue.end });
  });
  return result;
}

export function voiceClips(scene) {
  return Array.isArray(scene?.voiceClips) ? scene.voiceClips : emptyClips;
}

export function validateVoiceClips(scene) {
  if (!Object.hasOwn(scene, "voiceClips")) return scene;
  const clips = voiceClips(scene).filter((clip) =>
    clip && typeof clip.id === "string" && typeof clip.label === "string" &&
    Number.isFinite(clip.start) && clip.start >= 0 &&
    Number.isFinite(clip.duration) && clip.duration > 0 &&
    typeof clip.wav === "string" && /^data:audio\/wav;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(clip.wav)
  );
  return { ...scene, voiceClips: clips };
}

export function readWavDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Não foi possível guardar o WAV na cena."));
    reader.readAsDataURL(blob);
  });
}

let sharedUnlockCtx = null;

export function unlockAudioEngine() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!sharedUnlockCtx) sharedUnlockCtx = new AudioCtx();
      if (sharedUnlockCtx.state === "suspended") {
        sharedUnlockCtx.resume().catch(() => {});
      }
    }
  } catch {
    // Ignore unlock failures on restricted browsers.
  }
}

export function createSceneVoicePlayer() {
  let sceneId;
  let clips = emptyClips;
  let players = [];
  let previousTime = -1;
  let audioUnlocked = false;
  let lastSyncArgs = null;

  function clear() {
    for (const { audio } of players) {
      audio?.pause();
      audio?.removeAttribute("src");
      audio?.load();
    }
    players = [];
    clips = emptyClips;
    previousTime = -1;
    lastSyncArgs = null;
  }

  function ensureAudioElement(player) {
    if (!player.audio) {
      player.audio = new Audio(player.clip.wav);
      player.audio.volume = clipGain;
      player.audio.playsInline = true;
      player.audio.setAttribute("playsinline", "");
    }
    return player.audio;
  }

  function tryPlay(player, audio) {
    player.started = true;
    player.blocked = false;
    const promise = audio.play();
    if (promise && typeof promise.then === "function") {
      promise.then(() => {
        audioUnlocked = true;
        player.blocked = false;
      }).catch(() => {
        player.started = false;
        player.blocked = true;
      });
    }
  }

  function unlock() {
    unlockAudioEngine();
    audioUnlocked = true;
    for (const player of players) {
      if (player.blocked && player.audio) {
        player.blocked = false;
        player.started = false;
      }
    }
    if (lastSyncArgs && lastSyncArgs.playing) {
      sync(lastSyncArgs.scene, lastSyncArgs.time, true);
    }
  }

  function sync(scene, time, playing) {
    lastSyncArgs = { scene, time, playing };
    const nextClips = voiceClips(scene);
    if (scene?.id !== sceneId || clips !== nextClips) {
      clear();
      lastSyncArgs = { scene, time, playing };
      sceneId = scene?.id;
      clips = nextClips;
      players = clips.map((clip) => ({ clip, audio: null, started: false, blocked: false }));
    }
    const jumped = time < previousTime || time - previousTime > 0.3;
    previousTime = time;
    for (const player of players) {
      const { clip } = player;
      const offset = time - clip.start;
      if (!playing || offset < 0 || offset >= clip.duration) {
        if (player.started) player.audio?.pause();
        player.started = false;
        player.blocked = false;
        continue;
      }
      if (player.blocked && !audioUnlocked && !jumped) {
        continue;
      }
      const audio = ensureAudioElement(player);
      if (!player.started || jumped || Math.abs(audio.currentTime - offset) > 0.25) {
        try {
          audio.currentTime = offset;
        } catch {
          // Ignore seek errors before metadata loads.
        }
      }
      if (!player.started || jumped) {
        tryPlay(player, audio);
      }
    }
  }
  return { sync, clear, unlock };
}

async function decodeWav(context, clip) {
  const raw = atob(clip.wav.slice(wavPrefix.length));
  const bytes = Uint8Array.from(raw, (character) => character.charCodeAt(0));
  try {
    return await context.decodeAudioData(bytes.buffer);
  } catch {
    throw new Error("O áudio de “" + clip.label + "” está inválido. Gere o clipe novamente.");
  }
}

export async function createVoiceRecording(scenes, signal) {
  const scheduled = [];
  let sceneStart = 0;
  for (const scene of scenes) {
    const duration = Math.max(1, scene.duration);
    for (const clip of voiceClips(scene)) {
      if (clip.start < duration) {
        scheduled.push({ clip, start: sceneStart + clip.start, limit: duration - clip.start });
      }
    }
    sceneStart += duration;
  }
  if (!scheduled.length) return null;

  const context = new AudioContext();
  const destination = context.createMediaStreamDestination();
  function close() {
    destination.stream.getTracks().forEach((track) => track.stop());
    if (context.state !== "closed") void context.close();
  }

  try {
    await context.resume();
    for (const item of scheduled) {
      signal?.throwIfAborted();
      item.buffer = await decodeWav(context, item.clip);
    }
    return {
      track: destination.stream.getAudioTracks()[0],
      start() {
        const now = context.currentTime;
        for (const { buffer, start, limit } of scheduled) {
          const duration = Math.min(buffer.duration, limit);
          const source = context.createBufferSource();
          const gain = context.createGain();
          const fade = Math.min(fadeTime, duration / 2);
          source.buffer = buffer;
          gain.gain.value = clipGain;
          gain.gain.setValueAtTime(clipGain, now + start + duration - fade);
          gain.gain.linearRampToValueAtTime(0, now + start + duration);
          source.connect(gain).connect(destination);
          source.start(now + start, 0, duration);
        }
      },
      close
    };
  } catch (error) {
    close();
    throw error;
  }
}
