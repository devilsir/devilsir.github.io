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

// A tela de abertura mostra o preparo de verdade: cada volta do anel é uma escala pronta
const anel = document.getElementById('loader-anel');
sceneManager.aquecer(p => {
  anel.style.strokeDashoffset = String(1 - p);
}).then(() => {
  loader.classList.add('hidden');
  document.body.classList.add('pronto');
});

if (import.meta.env.DEV) window.__escala = sceneManager; // para inspecionar durante o desenvolvimento
