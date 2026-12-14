// =============================================================================
// core/menu.js — Botões das telas (menu principal, pausa, game over),
// carregamento dos modelos glTF e o "boot" (Nível 0 de fundo no menu).
// =============================================================================
import { game } from './context.js';
import { setupQuality, isTouch } from './renderer.js';
import { rt, $ } from './runtime.js';
import { newGame, resumeGame, goToMenu, setState, refreshMenuButtons, skipIntroFromPause } from './flow.js';
import { respawn } from './death.js';
import { openSlots } from './input.js';
import { loadModels } from '../game/models.js';
import { bindSettings } from '../game/settings.js';
import { JerryVoices } from '../game/jerry/voice.js';
import { bindCatalog } from '../game/catalog/index.js';

export function bindMenus() {
  bindSettings();
  bindCatalog(game, setState);
  document.querySelectorAll('[data-quality]').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-quality]').forEach((o) => o.classList.toggle('active', o === b));
    })
  );
  if (isTouch()) {
    document.querySelectorAll('[data-quality]').forEach((b) => b.classList.toggle('active', b.dataset.quality === 'low'));
  }
  $('enter-btn').disabled = true;
  $('enter-btn').addEventListener('click', () => {
    if (!rt.modelsReady) return;
    game.audio.init();
    $('loading').classList.add('show');
    requestAnimationFrame(() =>
      setTimeout(() => {
        newGame();
        $('loading').classList.remove('show');
      }, 0)
    );
  });
  $('load-btn').addEventListener('click', () => {
    if (!rt.modelsReady) return;
    game.audio.init();
    game.saves.openSlots('load');
  });
  $('resume-btn').addEventListener('click', resumeGame);
  $('pause-skip-intro-btn').addEventListener('click', skipIntroFromPause);
  $('pause-journal-btn').addEventListener('click', () => {
    $('pause').classList.remove('show');
    game.audio.setMuted(false);
    setState('playing');
    game.ui.openJournal();
  });
  $('pause-save-btn').addEventListener('click', () => openSlots('save'));
  $('pause-load-btn').addEventListener('click', () => openSlots('load'));
  $('menu-btn').addEventListener('click', goToMenu);
  $('retry-btn').addEventListener('click', respawn);
  $('over-load-btn').addEventListener('click', () => game.saves.openSlots('load'));
  $('newgame-btn').addEventListener('click', () => {
    $('gameover').classList.remove('show');
    newGame();
  });
  $('over-menu-btn').addEventListener('click', goToMenu);
  refreshMenuButtons();
}

export function boot() {
  JerryVoices.get(game.audio);
  setupQuality(game, 'low');
  game.world.load('lobby', { seed: 0x0b4c });
  game.ui.showHUD(false);
  $('title-card').classList.remove('show');
  // modelos glTF (personagem, NPCs, entidades, props): o botão libera quando terminam
  loadModels((p) => {
    if (!rt.modelsReady) $('enter-btn').textContent = `Carregando modelos… ${Math.round(p * 100)}%`;
  }).then(() => {
    rt.modelsReady = true;
    $('enter-btn').disabled = false;
    $('enter-btn').textContent = 'Entrar no Nível 0';
    // refaz o Nível 0 de fundo do menu já com os modelos
    if (rt.state === 'menu') game.world.load('lobby', { seed: 0x0b4c });
  });
}
