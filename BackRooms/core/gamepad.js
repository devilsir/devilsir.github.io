// =============================================================================
// core/gamepad.js — Controle (layout "standard": Xbox/PlayStation).
//   Analógico esq. anda · dir. olha · A pular · X interagir · B agachar (liga/
//   desliga) · Y lanterna · LB câmera · RB gravar · RT foto/golpe · LT correr
//   Direcional: ↑ mapa · ↓ giz · ← mochila · → trocar arma
//   L3 1ª/3ª pessoa · R3 jogar algo (distração) · Back diário · Start pausa
//   Escondido: segurar LT (ou A) prende a respiração
//   Nas janelas e menus: direcional escolhe, A confirma, B volta.
//   Na conversa: A também avança o texto e Y abre o histórico.
// O andar usa os mesmos campos do analógico de toque (rt.keys._tx/_tz).
// =============================================================================
import { game } from './context.js';
import { rotateLook } from './renderer.js';
import { rt } from './runtime.js';
import { runAction } from './input.js';
import { pauseGame, resumeGame } from './flow.js';
import { struggleHit } from './struggle.js';
import { respawn } from './death.js';

const DEAD = 0.16;
const LOOK = 620; // "pixels" de mouse por segundo no fundo do analógico
const prev = [];
let moved = false;
let crouch = false;

const PLAY = { 2: 'interact', 3: 'flashlight', 4: 'camera', 5: 'record', 7: 'primary', 8: 'journal', 10: 'view', 11: 'throw', 12: 'map', 13: 'chalk', 14: 'inventory', 15: 'gearCycle' };
const axis = (v) => (Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD));

/** Janela aberta por cima de tudo (a última da lista visível vence). */
function topLayer() {
  for (const sel of ['#options.show', '#slots.show', '#ending.show', '#gameover.show', '#modal.show', '#pause.show', '#menu:not(.hidden)']) {
    const el = document.querySelector(sel);
    if (el) return el;
  }
  return null;
}

function navigate(layer, dir) {
  const list = [...layer.querySelectorAll('button, input, select, summary')].filter((b) => !b.disabled && b.offsetParent !== null);
  if (!list.length) return;
  const i = list.indexOf(document.activeElement);
  const next = list[i < 0 ? 0 : (i + dir + list.length) % list.length];
  next.focus();
  next.scrollIntoView({ block: 'nearest' });
}

const esc = () => document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }));

export function updateGamepad(dt) {
  const pad = navigator.getGamepads?.().find?.((p) => p && p.connected && p.mapping === 'standard');
  if (!pad) return;
  const down = pad.buttons.map((b) => b.pressed || b.value > 0.5);
  const hit = (i) => down[i] && !prev[i];
  const k = rt.keys;

  if (rt.state === 'playing') {
    const x = axis(pad.axes[0]);
    const y = axis(pad.axes[1]);
    if (x || y) {
      k._touchActive = true;
      k._tx = x;
      k._tz = -y;
      moved = true;
    } else if (moved) {
      k._touchActive = false;
      k._tx = k._tz = 0;
      moved = false;
    }
    const lx = axis(pad.axes[2]);
    const ly = axis(pad.axes[3]);
    if (lx || ly) rotateLook(lx * Math.abs(lx) * LOOK * dt, ly * Math.abs(ly) * LOOK * 0.75 * dt);
    if (down[0] !== !!prev[0]) k.Space = down[0];
    if (down[6] !== !!prev[6]) k.ShiftLeft = down[6];
    if (hit(1)) k.KeyC = crouch = !crouch;
    if (hit(9)) pauseGame();
    else for (const [i, act] of Object.entries(PLAY)) if (hit(+i)) runAction(act);
  } else {
    moved = false;
    crouch = false;
    if (rt.state === 'struggle') {
      if (hit(0) || hit(2)) struggleHit();
    } else if (rt.state === 'dead' && hit(0) && !document.activeElement?.closest?.('#gameover')) respawn();
    else {
      const layer = topLayer();
      if (layer?.id === 'modal' && game.ui.kind === 'dialogue') {
        const u = game.ui;
        if (hit(12) || hit(14)) u._focusOption(-1);
        if (hit(13) || hit(15)) u._focusOption(1);
        if (hit(3)) u._toggleLog();
        if (hit(0)) u.confirmTalk();
        else if (hit(1)) esc();
      } else if (layer) {
        if (hit(12) || hit(14)) navigate(layer, -1);
        if (hit(13) || hit(15)) navigate(layer, 1);
        if (hit(0)) document.activeElement?.click?.();
        if (hit(9) && rt.state === 'paused') resumeGame();
        else if (hit(1) || (hit(8) && game.ui.kind === 'journal')) rt.state === 'paused' && layer.id === 'pause' ? resumeGame() : esc();
      } else if (rt.state === 'intro' && hit(9)) pauseGame();
    }
  }
  for (let i = 0; i < down.length; i++) prev[i] = down[i];
}
