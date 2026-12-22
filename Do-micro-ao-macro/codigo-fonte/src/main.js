import './style.css';
import { SceneManager } from './engine/SceneManager.js';
import { CosmicAudio } from './engine/audio.js';
import { Narrator } from './engine/narrator.js';
import { HUDController } from './ui/HUDController.js';

const canvas = document.getElementById('world');
const loader = document.getElementById('loader');

const audio = new CosmicAudio();
const narrator = new Narrator(audio);
let hud = null;

const sceneManager = new SceneManager(canvas, {
  getNarrationRemaining: () => narrator.remaining,
  onTimeUpdate: t => hud?.onTimeUpdate(t),
  onChapterChange: idx => hud?.updateChapterUI(idx),
  onPlayStateChange: playing => hud?.setPlayButtonState(playing),
  onViewModified: modified => hud?.onViewModified(modified),
  onNucleonInspect: nucleon => hud?.onNucleonInspect(nucleon)
});

hud = new HUDController(sceneManager, audio, narrator);

// Reveal smoothly once initial procedural textures & scenes are ready
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    loader?.classList.add('hidden');
  });
});
