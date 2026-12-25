// =============================================================================
// core/input.js — Teclado e mouse.
//   WASD/Shift/C mover · E interagir · F lanterna · V câmera on/off
//   clique = foto · R = gravar vídeo · roda = zoom (construção: escolhe peça)
//   B construir · Tab mochila · J diário · T 1ª/3ª pessoa · 1–6 itens rápidos
//   M mapa · N marca de giz
//   X troca a arma na mão (clique com a câmera abaixada = golpe/tiro)
//   L acende/apaga o isqueiro (ou risca um fósforo) · Z joga algo (distração)
//   Escondido: segurar Shift/Espaço prende a respiração
//   Q troca o personagem controlado (grupo) · H grupo segue/espera · G grupo ataca/desvia
//   ' ou F1 console do modo criativo · F5 salvar · F9 carregar · Esc pausa
// =============================================================================
import { game } from './context.js';
import { renderer, controls, rotateLook, isTouch } from './renderer.js';
import { rt, $ } from './runtime.js';
import { endIntro, pauseGame, resumeGame, requestLock, toggleCamera } from './flow.js';
import { respawn, endRemembering } from './death.js';
import { struggleHit } from './struggle.js';
import { showAll as showEnding } from './ending.js';
import { optionsOpen, closeOptions } from './options.js';
import { useItem, ITEMS } from '../game/items.js';
import { settings } from '../game/settings.js';

let touchJoyPointerId = null;
let resetTouchJoy = null;
let touchSprintOn = false;
let touchCrouchOn = false;
let touchMoreOpen = false;
let wasHidden = false;

function triggerPrimaryAction() {
  if (rt.state !== 'playing') return;
  if (game.jerry.control.active) {
    game.jerry.control.attack();
    return;
  }
  if (game.build.active) {
    game.build.place();
    return;
  }
  if (!game.camOn && game.gear.equipped) game.gear.attack();
  else game.footage.photo();
}

function triggerInteract() {
  if (rt.state !== 'playing') return;
  if (game.jerry.control.active) {
    game.jerry.control.link();
    return;
  }
  if (game.player.hidden) game.player.unhide();
  else if (rt.interactTarget) rt.interactTarget.action(game);
  else game.audio.deny();
}

export function syncTouchControls() {
  const wrap = $('br-touch-controls');
  if (!wrap) return;
  const playing = rt.state === 'playing' && !game.ui.isOpen && !game.saves.open && !game.creative.open;
  wrap.classList.toggle('show', playing);
  if (!playing) {
    if (touchJoyPointerId !== null) resetTouchJoy?.();
    touchSprintOn = false;
    touchCrouchOn = false;
    if (touchMoreOpen) {
      touchMoreOpen = false;
      $('br-touch-more')?.classList.remove('show');
    }
    return;
  }
  const setFlag = (act, cls, on) => {
    const b = wrap.querySelector(`[data-br-act="${act}"]`);
    if (b) b.classList.toggle(cls, !!on);
  };
  const p = game.player;
  if (!!p.hidden !== wasHidden) {
    // entrou/saiu do esconderijo: o mesmo botão troca de Correr para Fôlego, desligado
    wasHidden = !!p.hidden;
    if (touchSprintOn) touchSprintOn = rt.keys.ShiftLeft = false;
  }
  const building = !!game.build.active;
  const camOn = !!game.camOn;
  const rec = !!game.footage.recording;
  setFlag('interact', 'is-highlight', !!(rt.interactTarget || p.hidden));
  setFlag('flashlight', 'is-active', !!p.flashOn);
  setFlag('camera', 'is-active', camOn);
  setFlag('build', 'is-active', building);
  setFlag('view', 'is-active', !!p.thirdPerson);
  setFlag('sprint', 'is-active', !!rt.keys.ShiftLeft);
  setFlag('crouch', 'is-active', !!rt.keys.KeyC);
  setFlag('more', 'is-active', touchMoreOpen);
  setFlag('record', 'is-visible', camOn && !building);
  setFlag('record', 'is-recording', rec);
  setFlag('buildRotate', 'is-visible', building);
  setFlag('buildDemolish', 'is-visible', building);
  const runLbl = $('br-sprint-lbl');
  if (runLbl) runLbl.textContent = p.hidden ? 'Fôlego' : 'Correr'; // escondido: prende a respiração
  const primLbl = $('br-primary-lbl');
  if (primLbl) {
    primLbl.textContent = building ? 'Colocar' : !camOn && game.gear.equipped ? 'Atacar' : camOn ? 'Foto' : 'Usar';
  }
}

function onKeyDown(e) {
  const g = game;
  if (rt.state === 'catalog') return;
  if (optionsOpen()) {
    if (e.code === 'Escape') closeOptions();
    return;
  }
  // digitando num campo (semente): as teclas são do campo
  if (rt.state === 'menu' && e.target.closest?.('input, select, summary') && !/^F\d/.test(e.code)) return;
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
  if (settings.crouchToggle && e.code === 'KeyC') {
    if (!e.repeat) rt.keys.KeyC = !rt.keys.KeyC;
  } else rt.keys[e.code] = true;
  if (settings.crouchToggle && e.code.startsWith('Shift') && !g.player.hidden) rt.keys.KeyC = false; // correr levanta
  if (e.code === 'F5' && !e.repeat && ['playing', 'paused'].includes(rt.state) && rt.pausedFrom !== 'intro') return openSlots('save');
  if (e.code === 'F9' && !e.repeat && ['playing', 'paused', 'menu', 'dead'].includes(rt.state)) return openSlots('load');
  if (rt.state === 'struggle' && !e.repeat && (e.code === 'KeyE' || e.code === 'Space')) return struggleHit();
  if (rt.state === 'ending' && ['Space', 'Enter', 'Escape'].includes(e.code) && !e.target.closest?.('button')) return showEnding();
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
      case 'KeyM':
        g.ui.openJournal('map');
        break;
      case 'KeyN':
        g.map.chalk();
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
      case 'KeyZ':
        g.gear.throwLure();
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
      case 'Digit4':
      case 'Digit5':
      case 'Digit6':
      case 'Digit7':
      case 'Digit8': {
        const id = Object.keys(ITEMS).find((i) => ITEMS[i].quick === +e.code.slice(5));
        useItem(g, id);
        break;
      }
      default:
        break;
    }
  }
  if (e.code === 'KeyV' && !e.repeat && rt.state === 'playing') toggleCamera();
  if (e.code === 'KeyR' && rt.state === 'dead') respawn();
}

/** Ação dos botões de toque (data-br-act) e do controle (core/gamepad.js). */
export function runAction(act) {
  if (rt.state !== 'playing') return;
  switch (act) {
    case 'pause':
      pauseGame();
      break;
    case 'inventory':
      game.ui.openInventory();
      break;
    case 'journal':
      game.ui.openJournal();
      break;
    case 'map':
      game.ui.openJournal('map');
      break;
    case 'chalk':
      game.map.chalk();
      break;
    case 'view':
      game.player.toggleView();
      break;
    case 'build':
      if (!game.player.hidden) game.build.toggle();
      break;
    case 'more':
      touchMoreOpen = !touchMoreOpen;
      $('br-touch-more')?.classList.toggle('show', touchMoreOpen);
      break;
    case 'partyCycle':
      if (game.jerry.control.active) game.jerry.control.switchFriend();
      else game.party.cycle();
      break;
    case 'partyOrders':
      game.party.toggleOrders();
      break;
    case 'partyStance':
      game.party.toggleStance();
      break;
    case 'gearCycle':
      game.gear.cycle();
      break;
    case 'flame':
      game.gear.toggleFlame();
      break;
    case 'throw':
      game.gear.throwLure();
      break;
    case 'zoomIn':
      if (game.camOn) game.footage.setZoom(-1); // negativo = aproximar (igual à roda para cima)
      break;
    case 'zoomOut':
      if (game.camOn) game.footage.setZoom(1);
      break;
    case 'sprint':
      touchSprintOn = !touchSprintOn;
      if (touchSprintOn) {
        touchCrouchOn = false;
        rt.keys.KeyC = false;
      }
      rt.keys.ShiftLeft = touchSprintOn;
      break;
    case 'crouch':
      touchCrouchOn = !touchCrouchOn;
      if (touchCrouchOn) {
        touchSprintOn = false;
        rt.keys.ShiftLeft = false;
      }
      rt.keys.KeyC = touchCrouchOn;
      break;
    case 'primary':
      triggerPrimaryAction();
      break;
    case 'interact':
      triggerInteract();
      break;
    case 'flashlight':
      game.player.toggleFlashlight();
      break;
    case 'camera':
      toggleCamera();
      break;
    case 'record':
      game.footage.toggleRecord();
      break;
    case 'buildRotate':
      if (game.build.active) game.build.handleKey('KeyR');
      break;
    case 'buildDemolish':
      if (game.build.active) game.build.demolish();
      break;
    default:
      break;
  }
  syncTouchControls();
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
    if (settings.crouchToggle && e.code === 'KeyC') return;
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
    if (e.button === 0) triggerPrimaryAction();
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
    touchSprintOn = false;
    touchCrouchOn = false;
    resetTouchJoy?.();
  });

  controls.addEventListener('lock', () => {
    rt.lockedOnce = true;
    rt.pendingPause = false;
    if (rt.state === 'paused' && !game.saves.open) resumeGame();
  });
  controls.addEventListener('unlock', () => {
    for (const k in rt.keys) rt.keys[k] = false;
    if (isTouch()) return;
    if (rt.state === 'intro') {
      pauseGame(); // a intro pausa onde está (não pula mais)
      return;
    }
    if (rt.state === 'playing' && rt.lockedOnce) pauseGame();
    else if (['transition', 'resting', 'remembering', 'struggle'].includes(rt.state) && rt.lockedOnce) rt.pendingPause = true;
  });
  renderer.domElement.addEventListener('click', () => {
    if (!isTouch() && rt.state === 'playing' && !document.pointerLockElement) requestLock();
  });

  // Drag-to-look no canvas para dispositivos touch (independente do joystick esquerdo)
  let lookDrag = null;
  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    if (rt.state === 'remembering' && rt.rememberT > 1) {
      endRemembering();
      return;
    }
    if (rt.state !== 'playing' || game.ui.isOpen || game.saves.open || game.creative.open) return;
    if (lookDrag !== null) return;
    e.preventDefault();
    lookDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try {
      dom.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  });
  dom.addEventListener('pointermove', (e) => {
    if (!lookDrag || e.pointerId !== lookDrag.id) return;
    if (rt.state !== 'playing') {
      lookDrag = null;
      return;
    }
    e.preventDefault();
    const dx = e.clientX - lookDrag.x;
    const dy = e.clientY - lookDrag.y;
    lookDrag.x = e.clientX;
    lookDrag.y = e.clientY;
    rotateLook(dx, dy);
  });
  const endLook = (e) => {
    if (lookDrag && e.pointerId === lookDrag.id) lookDrag = null;
  };
  dom.addEventListener('pointerup', endLook);
  dom.addEventListener('pointercancel', endLook);
  dom.addEventListener('lostpointercapture', endLook);

  // Tocar em #skip-hint pula a introdução no touch
  const skipEl = $('skip-hint');
  if (skipEl) {
    skipEl.addEventListener('pointerdown', (e) => {
      if (rt.state !== 'intro') return;
      e.preventDefault();
      e.stopPropagation();
      endIntro();
    });
  }

  // Tocar em #prompt interage diretamente (equivalente a E)
  const promptEl = $('prompt');
  if (promptEl) {
    promptEl.addEventListener('pointerdown', (e) => {
      if (rt.state !== 'playing' || !promptEl.classList.contains('show')) return;
      e.preventDefault();
      e.stopPropagation();
      // com algo na porta, tocar no aviso prende a respiração (não sai do esconderijo)
      if (game.player.holdingBreath || game.player.sniffedBy(game.world.current)) runAction('sprint');
      else triggerInteract();
    });
  }

  // Controles virtuais (.br-touch-controls)
  const wrap = $('br-touch-controls');
  const joy = $('br-joystick');
  const knob = $('br-joystick-knob');
  if (wrap && joy && knob) {
    resetTouchJoy = () => {
      touchJoyPointerId = null;
      joy.classList.remove('is-active', 'is-sprinting');
      knob.style.transform = 'translate3d(0px, 0px, 0px)';
      rt.keys._touchActive = false;
      rt.keys._tx = 0;
      rt.keys._tz = 0;
      rt.keys.KeyW = false;
      rt.keys.KeyS = false;
      rt.keys.KeyA = false;
      rt.keys.KeyD = false;
      rt.keys.ShiftLeft = touchSprintOn;
    };
    const updateJoy = (clientX, clientY) => {
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxR = Math.max(24, rect.width * 0.38);
      const rx = clientX - cx;
      const ry = clientY - cy;
      const dist = Math.hypot(rx, ry);
      const clamped = Math.min(dist, maxR);
      const ang = dist > 0.001 ? Math.atan2(ry, rx) : 0;
      const dx = Math.cos(ang) * clamped;
      const dy = Math.sin(ang) * clamped;
      const nx = dx / maxR;
      const nz = -dy / maxR;
      const autoSprint = dist >= maxR * 0.9 && nz > 0.45 && !touchCrouchOn;
      joy.classList.toggle('is-sprinting', autoSprint);
      knob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
      rt.keys._touchActive = true;
      rt.keys._tx = nx;
      rt.keys._tz = nz;
      rt.keys.KeyW = nz > 0.35;
      rt.keys.KeyS = nz < -0.35;
      rt.keys.KeyD = nx > 0.35;
      rt.keys.KeyA = nx < -0.35;
      rt.keys.ShiftLeft = touchSprintOn || autoSprint;
    };
    joy.addEventListener('pointerdown', (e) => {
      if (touchJoyPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      touchJoyPointerId = e.pointerId;
      joy.classList.add('is-active');
      try {
        joy.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      updateJoy(e.clientX, e.clientY);
    });
    joy.addEventListener('pointermove', (e) => {
      if (e.pointerId !== touchJoyPointerId) return;
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    const releaseJoy = (e) => {
      if (e.pointerId !== touchJoyPointerId) return;
      resetTouchJoy();
    };
    joy.addEventListener('pointerup', releaseJoy);
    joy.addEventListener('pointercancel', releaseJoy);
    joy.addEventListener('lostpointercapture', releaseJoy);

    wrap.addEventListener('contextmenu', (e) => e.preventDefault());
    wrap.querySelectorAll('[data-br-act]').forEach((btn) => {
      const act = btn.dataset.brAct;
      if (act === 'jump') {
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          rt.keys.Space = true;
          try {
            btn.setPointerCapture(e.pointerId);
          } catch {
            /* ignore */
          }
        });
        const relJump = () => {
          rt.keys.Space = false;
        };
        btn.addEventListener('pointerup', relJump);
        btn.addEventListener('pointercancel', relJump);
        btn.addEventListener('lostpointercapture', relJump);
        return;
      }
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        runAction(act);
      });
    });
  }
}
