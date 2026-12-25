// =============================================================================
// core/menu.js — Botões das telas (menu principal, pausa, game over),
// carregamento dos modelos glTF e o "boot" (Nível 0 de fundo no menu).
// =============================================================================
import { game } from './context.js';
import { setupQuality } from './renderer.js';
import { rt, $ } from './runtime.js';
import { newGame, resumeGame, goToMenu, setState, refreshMenuButtons, skipIntroFromPause } from './flow.js';
import { respawn } from './death.js';
import { openSlots } from './input.js';
import { loadModels } from '../game/models.js';
import { bindSettings, setSetting } from '../game/settings.js';
import { bindOptions } from './options.js';
import { bindEnding } from './ending.js';
import { struggleHit } from './struggle.js';
import { DIFFICULTIES } from '../game/difficulty.js';
import { JerryVoices } from '../game/jerry/voice.js';
import { bindCatalog } from '../game/catalog/index.js';
import { MUTATORS } from '../game/mutators.js';
import { dailyRules, dayLabel, bestOf } from '../game/daily.js';

/** Botão "Fita do dia": regras de hoje e o seu recorde. */
function describeDaily() {
  const d = dailyRules();
  const best = bestOf(d.key);
  $('daily-btn').innerHTML = `Fita do dia ${dayLabel(d.key)} <small>${d.mut.map((id) => MUTATORS[id].name).join(' + ')}${best ? ` · recorde ${best}` : ''}</small>`;
  $('daily-btn').title = d.mut.map((id) => `${MUTATORS[id].name}: ${MUTATORS[id].desc}`).join('\n');
}

export function bindMenus() {
  $('difficulty').innerHTML = Object.entries(DIFFICULTIES).map(([k, d]) => `<option value="${k}">${d.name}</option>`).join('');
  const describe = () => ($('difficulty-desc').textContent = DIFFICULTIES[$('difficulty').value].desc);
  bindSettings();
  bindOptions();
  bindEnding();
  describe();
  $('difficulty').addEventListener('change', describe);
  $('struggle').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    struggleHit();
  });
  $('mutators').innerHTML = Object.entries(MUTATORS).map(([id, m]) => `<label class="check"><input type="checkbox" value="${id}" /> <span><b>${m.name}</b> ${m.desc}</span></label>`).join('');
  const count = () => ($('mutators-count').textContent = `${document.querySelectorAll('#mutators input:checked').length || 'nenhuma'}`);
  $('mutators').addEventListener('change', count);
  count();
  describeDaily();
  $('daily-btn').disabled = true;
  $('daily-btn').addEventListener('click', () => start({ daily: true }));
  bindCatalog(game, setState);
  document.querySelectorAll('[data-quality]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.quality === 'auto') setSetting('autoQ', 'high'); // mede de novo a partir da alta
    setSetting('quality', b.dataset.quality);
  }));
  $('enter-btn').disabled = true;
  $('enter-btn').addEventListener('click', () => start());
  function start(opts) {
    if (!rt.modelsReady) return;
    game.audio.init();
    $('loading').classList.add('show');
    requestAnimationFrame(() =>
      setTimeout(() => {
        newGame(opts);
        $('loading').classList.remove('show');
      }, 0)
    );
  }
  $('continue-btn').addEventListener('click', () => {
    const last = game.saves.latest();
    if (!rt.modelsReady || !last) return;
    game.audio.init();
    $('loading').classList.add('show');
    requestAnimationFrame(() =>
      setTimeout(() => {
        game.saves.load(last.slot);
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
    newGame({ daily: !!game.flags.daily }); // tentar de novo a mesma fita do dia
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
    $('daily-btn').disabled = false;
    refreshMenuButtons();
    // refaz o Nível 0 de fundo do menu já com os modelos
    if (rt.state === 'menu') {
      game.world.load('lobby', { seed: 0x0b4c });
      $('title-card').classList.remove('show'); // sem o nome do nível atrás do menu
    }
  });
}
