// =============================================================================
// core/input.js — Teclado e mouse.
//   WASD/Shift/C mover · E interagir · F lanterna · V câmera on/off
//   clique = foto · R = gravar vídeo · roda = zoom (construção: escolhe peça)
//   B construir · Tab mochila · J diário · T 1ª/3ª pessoa · 1–6 itens rápidos
//   X troca a arma na mão (clique com a câmera abaixada = golpe/tiro)
//   L acende/apaga o isqueiro (ou risca um fósforo)
//   Q troca o personagem controlado (grupo) · H grupo segue/espera · G grupo ataca/desvia
//   ' ou F1 console do modo criativo · F5 salvar · F9 carregar · Esc pausa
// =============================================================================
import { game } from './context.js';
import { renderer, controls } from './renderer.js';
import { rt } from './runtime.js';
import { endIntro, pauseGame, resumeGame, requestLock, toggleCamera } from './flow.js';
import { respawn, endRemembering } from './death.js';
import { useItem, ITEMS } from '../game/items.js';

function onKeyDown(e) {
  const g = game;
  if (rt.state === 'catalog') return;
  if (rt.state === 'playing' && g.jerry.control.active && e.code.startsWith('Arrow')) e.preventDefault();
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'F1', 'F5', 'F9'].includes(e.code)) e.preventDefault();
  if (g.saves.open) return g.saves.handleKey(e);
  if (g.creative.open) return; // o input do console trata as teclas
  if (e.code === 'Backquote' || e.code === 'F1' || e.code === 'Quote') {
    if (!e.repeat && (rt.state === 'playing' || (rt.state === 'paused' && rt.pausedFrom !== 'intro'))) {
      if (rt.state === 'paused') {
        document.getElementById('pause').classList.remove('show');
        g.audio.setMuted(false);
        g.setState('playing');
      }
      g.creative.toggleConsole();
    }
    return;
  }
  if (g.ui.isOpen) {
    g.ui.handleKey(e);
    return;
  }
  rt.keys[e.code] = true;
  if (e.code === 'F5' && !e.repeat && ['playing', 'paused'].includes(rt.state) && rt.pausedFrom !== 'intro') return openSlots('save');
  if (e.code === 'F9' && !e.repeat && ['playing', 'paused', 'menu', 'dead'].includes(rt.state)) return openSlots('load');
  if (rt.state === 'intro' && e.code === 'Space') return endIntro();
  if (rt.state === 'intro' && e.code === 'Escape') return pauseGame();
  if (rt.state === 'remembering' && (e.code === 'Space' || e.code === 'Escape') && rt.rememberT > 1) return endRemembering();
  if (rt.state === 'playing' && !e.repeat) {
    const control = g.jerry.control;
    if (control.active) {
      if (e.code === 'KeyY') control.stop(true);
      if (e.code === 'KeyE') control.link();
      if (e.code === 'KeyX') control.attack();
      if (e.code === 'KeyQ') control.switchFriend();
      return;
    }
    if (g.build.active && g.build.handleKey(e.code)) return;
    switch (e.code) {
      case 'KeyF':
        g.player.toggleFlashlight();
        break;
      case 'KeyE':
        if (g.player.hidden) g.player.unhide();
        else if (rt.interactTarget) rt.interactTarget.action(g);
        else g.audio.deny();
        break;
      case 'KeyR':
        g.footage.toggleRecord();
        break;
      case 'Tab':
        g.ui.openInventory();
        break;
      case 'KeyJ':
        g.ui.openJournal();
        break;
      case 'KeyT':
        g.player.toggleView();
        break;
      case 'KeyQ':
        g.party.cycle();
        break;
      case 'KeyH':
        g.party.toggleOrders();
        break;
      case 'KeyG':
        g.party.toggleStance();
        break;
      case 'KeyB':
        if (!g.player.hidden) g.build.toggle();
        break;
      case 'KeyX':
        g.gear.cycle();
        break;
      case 'KeyL':
        g.gear.toggleFlame();
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
      case 'Digit5':
      case 'Digit6': {
        const id = Object.keys(ITEMS).find((i) => ITEMS[i].quick === +e.code.slice(5));
        useItem(g, id);
        break;
      }
      default:
        break;
    }
  }
  if (e.code === 'KeyV' && !e.repeat && !['menu', 'dead', 'dying', 'intro'].includes(rt.state) && rt.pausedFrom !== 'intro') toggleCamera();
  if (e.code === 'KeyR' && rt.state === 'dead') respawn();
}

/** Abre a tela de slots por cima do jogo (pausa antes). */
export function openSlots(mode) {
  if (rt.state === 'playing') pauseGame();
  document.getElementById('pause').classList.remove('show');
  game.saves.openSlots(mode);
}

export function bindInput() {
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', (e) => {
    rt.keys[e.code] = false;
  });
  // clique: constrói (modo construção) ou fotografa; botão direito desmonta
  document.addEventListener('mousedown', (e) => {
    if (rt.state !== 'playing' || !document.pointerLockElement) return;
    if (game.jerry.control.active) {
      if (e.button === 0) game.jerry.control.attack();
      return;
    }
    if (game.build.active) {
      if (e.button === 0) game.build.place();
      else if (e.button === 2) game.build.demolish();
      return;
    }
    if (e.button === 0) {
      if (!game.camOn && game.gear.equipped) game.gear.attack(); // arma na mão: golpe/tiro
      else game.footage.photo();
    }
    else if (e.button === 2) game.footage.resetZoom();
  });
  document.addEventListener('contextmenu', (e) => {
    if (rt.state === 'playing') e.preventDefault();
  });
  document.addEventListener(
    'wheel',
    (e) => {
      if (rt.state !== 'playing' || game.jerry.control.active) return;
      if (game.build.active) game.build.select(game.build.sel + (e.deltaY > 0 ? 1 : -1));
      else if (game.camOn) game.footage.setZoom(e.deltaY < 0 ? -1 : 1);
    },
    { passive: true }
  );
  window.addEventListener('blur', () => {
    for (const k in rt.keys) rt.keys[k] = false;
  });

  controls.addEventListener('lock', () => {
    rt.lockedOnce = true;
    rt.pendingPause = false;
    if (rt.state === 'paused' && !game.saves.open) resumeGame();
  });
  controls.addEventListener('unlock', () => {
    for (const k in rt.keys) rt.keys[k] = false;
    if (rt.state === 'intro') {
      pauseGame(); // a intro pausa onde está (não pula mais)
      return;
    }
    if (rt.state === 'playing' && rt.lockedOnce) pauseGame();
    else if (['transition', 'resting', 'remembering'].includes(rt.state) && rt.lockedOnce) rt.pendingPause = true;
  });
  renderer.domElement.addEventListener('click', () => {
    if (rt.state === 'playing' && !document.pointerLockElement) requestLock();
  });
}
