// =============================================================================
// core/flow.js — Máquina de estados do jogo:
//   menu → intro → playing ⇄ ui/console/paused/resting/transition → dying → dead
//   → remembering → playing
//   playing → struggle (agarrão) → playing ou dying · playing → ending (final)
// Novo jogo (normal ou criativo), carregar save, pausa, menu, descanso,
// liga/desliga câmera e a ponte com a tela de slots.
// =============================================================================
import { renderer, camera, setupQuality, isTouch } from './renderer.js';
import { rt, $ } from './runtime.js';
import { game } from './context.js';
import { IntroCutscene } from '../game/cutscene/index.js';
import { freshFlags } from '../game/flags.js';
import { restoreGame, restoreAfterLoad } from '../game/save/serialize.js';
import { BED_FOR } from '../game/sound-map.js';
import { settings, qualityKey } from '../game/settings.js';
import { randomSeedText } from '../game/seeds.js';
import { applySettings } from './options.js';
import { clearStruggle } from './struggle.js';
import { clearFrames, stopRewind } from './rewind.js';
import { MUTATORS, activeMutators, mut } from '../game/mutators.js';
import { dailyRules, dayLabel } from '../game/daily.js';
import { scatterFriends } from '../game/party/house.js';
import { SCATTERED } from '../game/party/lines.js';

export function setState(s) {
  rt.state = s;
  game.state = s;
  document.body.dataset.gameState = s;
  if (s !== 'dead') stopRewind();
  if (s !== 'playing') {
    for (const k in rt.keys) rt.keys[k] = false;
  }
  if (s === 'playing' && rt.pendingPause && !isTouch() && !document.pointerLockElement) {
    rt.pendingPause = false;
    pauseGame();
  }
}

export function requestLock() {
  if (isTouch()) return;
  try {
    const r = renderer.domElement.requestPointerLock();
    if (r && r.catch) r.catch(() => {});
  } catch (e) {
    /* pointer lock indisponível: o jogo segue sem mouse look */
  }
}

export function enterModal() {
  if (rt.state !== 'playing') return;
  setState('ui');
  game.ui.prompt('');
  if (document.pointerLockElement) document.exitPointerLock();
}
export function exitModal() {
  if (rt.state !== 'ui') return;
  setState('playing');
  requestLock();
}


/** Zera todos os sistemas para uma partida nova (ou antes de carregar um save). */
function resetSystems(creative) {
  dropCutscene();
  clearStruggle();
  game.audio.init();
  game.audio.setMuted(false);
  const q = qualityKey();
  if (game.quality.key !== q || !game.postfx) setupQuality(game, q);
  game.flags = freshFlags();
  game.inventory.clear();
  game.quests.reset();
  game.build.reset();
  game.remembrance.reset();
  game.economy.reset();
  game.factions.reset();
  game.jerry.reset();
  game.gear.reset();
  game.footage.reset();
  game.creative.reset(creative);
  game.party.reset();
  game.player.reset(true);
  game.ui.boardOffers = null;
  game.ui.clearToasts();
  game.map.rec = null;
  game.stats.prev = null;
  game.echo.newGame();
  clearFrames();
  rt.gameTime = 0;
  camera.fov = settings.fov;
  applySettings();
  if (game.camOn) toggleCamera(true); // começa com a câmera desligada: visão limpa
}

/** @param {{daily?:boolean}} o  daily: Fita do dia (semente e regras pela data) */
export function newGame({ daily = false } = {}) {
  const creative = !daily && !!$('creative-toggle')?.checked;
  resetSystems(creative);
  game.flags.difficulty = daily ? 'normal' : settings.difficulty;
  game.flags.seedText = $('seed-input')?.value.trim().slice(0, 32) || randomSeedText();
  const rules = daily ? dailyRules() : null;
  const picked = rules ? rules.mut : [...document.querySelectorAll('#mutators input:checked')].map((i) => i.value);
  game.flags.mut = Object.fromEntries(picked.map((id) => [id, true]));
  if (rules) {
    game.flags.daily = rules.key;
    game.flags.seedText = rules.seedText;
  }
  if (mut(game, 'scattered')) scatterFriends(game);
  if (mut(game, 'lens') && !game.camOn) toggleCamera(true);
  game.flags.runId = `${Date.now()}-${game.flags.seedText}`; // identifica a partida no autosave
  game.inventory.add('battery', 1);
  game.inventory.add('almond_water', 1);
  game.inventory.add('tape', 3);
  if (creative) {
    game.inventory.add('tape', 20);
    game.economy.add(500);
  }
  game.world.load('lobby');
  game.audio.setBed?.(BED_FOR.lobby);
  $('menu').classList.add('hidden');
  $('gameover').classList.remove('show');
  $('pause').classList.remove('show');
  game.ui.updateQuick();
  game.footage.refreshHud();
  requestLock();
  if ($('intro-toggle').checked && !creative) {
    $('title-card').classList.remove('show'); // o título aparece só no despertar
    rt.cutscene = new IntroCutscene(game);
    rt.cutscene.start();
    game.ui.showHUD(false);
    game.ui.showSkip(true);
    setState('intro');
  } else beginPlay();
}

/** Carrega um save (chamado por SaveSystem.load). */
export function loadGame(d) {
  resetSystems(!!d.creative?.active);
  restoreGame(game, d);
  const w = d.world;
  game.world.load(w.id, { seed: w.seed, variant: w.variant ?? undefined, section: w.section || null, at: { x: d.player.x, z: d.player.z, yaw: d.player.yaw } });
  restoreAfterLoad(game, d);
  rt.gameTime = d.playTime || 0;
  if (d.camOn === false && game.camOn) toggleCamera(true);
  if (mut(game, 'lens') && !game.camOn) toggleCamera(true);
  $('menu').classList.add('hidden');
  $('gameover').classList.remove('show');
  $('pause').classList.remove('show');
  $('remember-card').classList.remove('show');
  game.ui.close();
  game.ui.updateQuick();
  game.ui.showSkip(false);
  game.ui.showHUD(true);
  game.footage.refreshHud();
  game.postfx.uniforms.uFade.value = 1;
  setState('playing');
  requestLock();
  game.toast(`Jogo carregado: ${d.label}.`, 3);
}

export function beginPlay() {
  const level = game.world.current;
  game.player.spawn(level.spawn.x, level.spawn.z, level.spawn.yaw);
  game.ui.showSkip(false);
  game.ui.showHUD(true);
  game.ui.titleCard(level.biome, true);
  setState('playing');
  game.toast(
    game.creative.active
      ? "Modo criativo: ' (aspas) ou F1 abre o console. Digite ajuda."
      : isTouch()
        ? 'Analógico esquerdo anda · Arraste a tela para olhar · Botões à direita para agir, interagir, lanterna e câmera VHS.'
        : 'Explore. Sobreviva. Clique fotografa · R grava · V liga/desliga a câmera · E interage.',
    7
  );
  const on = activeMutators(game);
  if (on.length) game.toast(`${game.flags.daily ? `Fita do dia ${dayLabel(game.flags.daily)}` : 'Fita especial'}: ${on.map((id) => MUTATORS[id].name).join(' + ')}`, 8, 'gold');
  if (mut(game, 'scattered')) setTimeout(() => rt.state === 'playing' && game.ui.subtitle('Nando', SCATTERED, '#e8c35a', 4), 3000);
}

export function endIntro() {
  if (!rt.cutscene) return;
  rt.cutscene.finish();
  rt.cutscene = null;
  game.postfx.uniforms.uFade.value = 0.6;
  beginPlay();
}

/** Descarta a introdução sem começar a jogar (menu, carregar save). */
function dropCutscene() {
  if (rt.cutscene) rt.cutscene.finish({ quiet: true });
  rt.cutscene = null;
  rt.pausedFrom = null;
  document.body.classList.remove('intro-paused');
}

/** Pausa o jogo — ou a introdução, que continua de onde parou ao voltar. */
export function pauseGame() {
  if (rt.state !== 'playing' && rt.state !== 'intro') return;
  rt.pausedFrom = rt.state;
  if (rt.state === 'playing' && game.footage.recording) game.footage.toggleRecord();
  document.body.classList.toggle('intro-paused', rt.state === 'intro');
  if (rt.state === 'intro') rt.cutscene?.pause?.(); // a voz para no ponto exato
  setState('paused');
  $('pause').classList.add('show');
  game.audio.setMuted(true);
}
export function resumeGame() {
  if (rt.state !== 'paused') return;
  $('pause').classList.remove('show');
  game.audio.setMuted(false);
  const back = rt.pausedFrom === 'intro' && rt.cutscene ? 'intro' : 'playing';
  rt.pausedFrom = null;
  document.body.classList.remove('intro-paused');
  setState(back);
  if (back === 'intro') rt.cutscene.resume?.();
  requestLock();
}
/** Botão "Pular introdução" da pausa. */
export function skipIntroFromPause() {
  if (rt.state !== 'paused' || rt.pausedFrom !== 'intro') return;
  $('pause').classList.remove('show');
  game.audio.setMuted(false);
  rt.pausedFrom = null;
  document.body.classList.remove('intro-paused');
  endIntro();
  requestLock();
}
export function goToMenu() {
  game.jerry.control.stop();
  game.voice.stopAll();
  // da pausa para o menu: não perde o que já andou
  if (rt.state === 'paused' && rt.pausedFrom !== 'intro') game.saves.auto();
  dropCutscene();
  clearStruggle();
  game.ui.clearToasts();
  game.ui.showSkip(false);
  setState('menu');
  game.ui.close();
  game.creative.closeConsole();
  $('pause').classList.remove('show');
  $('gameover').classList.remove('show');
  $('menu').classList.remove('hidden');
  game.ui.showHUD(false);
  game.audio.setMuted(true);
  if (document.pointerLockElement) document.exitPointerLock();
  refreshMenuButtons();
}

/** Tela de slots fechada: volta para onde estava (pausa ou menu). */
export function onSlotsClosed() {
  if (rt.state === 'paused') $('pause').classList.add('show');
}

/** Descansar: em abrigos, ou em qualquer lugar numa cama construída (force). */
export function startRest(force = false) {
  if (!game.world.current.safe && !force) return;
  if (rt.state === 'ui') game.ui.close();
  setState('resting');
  rt.restT = 0;
  game.audio.rest();
  game.toast('Você se deita e fecha os olhos por um tempo…', 3);
}

/** V: liga/desliga a câmera. Desligada: imagem crua e mais escura, sem a
 * estática que avisa das entidades — mas sem a luz do REC denunciando você. */
export function toggleCamera(silent = false) {
  if (game.camOn && mut(game, 'lens') && rt.state === 'playing') return game.toast('Ela não desliga. (Fita "Só pela lente")', 2);
  game.camOn = !game.camOn;
  if (game.camOn) game.gear?.holster(true); // levantar a câmera guarda a arma
  game.vhsOn = game.camOn;
  game.postfx?.setVHS(game.camOn);
  $('vhs-overlay').classList.toggle('show', game.camOn);
  game.applyExposure();
  game.ui.setCamera(game.camOn);
  if (!game.camOn) {
    if (game.footage.recording) game.footage.toggleRecord();
    game.footage.resetZoom();
  }
  if (silent === true) return;
  game.audio.staticBurst();
  game.audio.playSample?.('switch', { gain: 0.5, index: 1 });
  if (!game.flags.camHint) {
    game.flags.camHint = true;
    game.toast(game.camOn ? 'Câmera ligada: clique fotografa, R grava (a imagem de fita aparece gravando). A estática avisa de entidades por perto.' : 'Câmera desligada: visão limpa, sem a estática que avisa das entidades — e sem a luz do REC te denunciando.', 6);
  }
}

/** "Continuar" (save mais recente, autosave incluído) e "Carregar" do menu. */
export function refreshMenuButtons() {
  const last = game.saves.latest();
  $('load-btn').disabled = !last;
  const b = $('continue-btn');
  b.hidden = !last;
  b.disabled = !rt.modelsReady;
  if (last) b.innerHTML = `Continuar <small>${last.info.label.replace(/[<&]/g, '')} · ${Math.floor((last.info.playTime || 0) / 60)} min</small>`;
}
