// Controles do jogo: teclado, mouse e botões de toque (criados em js/game/hud.js).
// held: teclas seguradas (left/right/jump); pressed: ações apertadas neste quadro.

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  KeyJ: 'attack', KeyZ: 'attack',
  KeyK: 'dash', KeyX: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash',
  KeyL: 'thread', KeyC: 'thread',
  Escape: 'pause', KeyP: 'pause', Enter: 'confirm',
};

export function createInput(root) {
  const held = new Set();
  let pressed = new Set();
  const on = (a) => { if (!held.has(a)) pressed.add(a); held.add(a); };
  const off = (a) => held.delete(a);

  const kd = (e) => {
    const a = KEYS[e.code];
    if (!a) return;
    e.preventDefault();
    if (!e.repeat) on(a);
  };
  const ku = (e) => { const a = KEYS[e.code]; if (a) off(a); };
  const md = (e) => {
    if (e.target.closest('button')) return;
    if (e.button === 0) on('attack');
    if (e.button === 2) on('thread');
  };
  const mu = (e) => { if (e.button === 0) off('attack'); if (e.button === 2) off('thread'); };
  const cm = (e) => e.preventDefault();

  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  root.addEventListener('mousedown', md);
  addEventListener('mouseup', mu);
  root.addEventListener('contextmenu', cm);

  return {
    held, // left/right/jump
    take: (a) => { const v = pressed.has(a); pressed.delete(a); return v; },
    peek: (a) => pressed.has(a),
    any: () => pressed.size > 0,
    endFrame: () => { pressed = new Set(); },
    // botões de toque
    press: on,
    release: off,
    clear: () => { held.clear(); pressed.clear(); },
    destroy() {
      removeEventListener('keydown', kd);
      removeEventListener('keyup', ku);
      root.removeEventListener('mousedown', md);
      removeEventListener('mouseup', mu);
      root.removeEventListener('contextmenu', cm);
    },
  };
}
