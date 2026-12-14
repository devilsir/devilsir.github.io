// Controles do jogo: teclado, mouse e botões de toque (criados em js/game/hud.js).
// held: teclas seguradas (left/right/jump/down); pressed: ações apertadas neste quadro.

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', KeyZ: 'attack',
  KeyK: 'kick', KeyX: 'kick',
  KeyL: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash',
  KeyC: 'thread', KeyQ: 'thread',
  Escape: 'pause', KeyP: 'pause', Enter: 'confirm',
};

export function createInput(root) {
  const held = new Set();
  // onde o mouse clicou (para o golpe sair para aquele lado); o jogo converte para o mundo
  let aim = null;
  let pressed = new Set();
  const on = (a) => { if (!held.has(a)) pressed.add(a); held.add(a); };
  const off = (a) => held.delete(a);

  const kd = (e) => {
    const a = KEYS[e.code];
    if (!a) return;
    e.preventDefault();
    if (!e.repeat) { on(a); if (a === 'attack' || a === 'kick' || a === 'thread') aim = null; }
  };
  const ku = (e) => { const a = KEYS[e.code]; if (a) off(a); };
  // somente ponteiro de mouse dispara ataque/Fio ao clicar na tela (evita disparo acidental no toque)
  const pd = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.target.closest('button, .g-menu')) return;
    if (e.button === 0 || e.button === 2) aim = { x: e.clientX, y: e.clientY };
    if (e.button === 0) on('attack');
    if (e.button === 2) on('thread');
  };
  const pu = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.button === 0) off('attack');
    if (e.button === 2) off('thread');
  };
  const onBlur = () => { held.clear(); pressed.clear(); aim = null; };
  const cm = (e) => e.preventDefault();

  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  addEventListener('blur', onBlur);
  root.addEventListener('pointerdown', pd);
  addEventListener('pointerup', pu);
  addEventListener('pointercancel', pu);
  root.addEventListener('contextmenu', cm);

  return {
    held, // left/right/jump/down
    take: (a) => { const v = pressed.has(a); pressed.delete(a); return v; },
    // x do mundo onde o mouse clicou (null se o golpe veio do teclado); usa uma vez só
    toWorld: null,
    takeAim() { const a = aim; aim = null; return a && this.toWorld ? this.toWorld(a.x, a.y) : null; },
    peek: (a) => pressed.has(a),
    any: () => pressed.size > 0,
    endFrame: () => { pressed = new Set(); },
    // botões de toque
    press: on,
    release: off,
    clear: () => { held.clear(); pressed.clear(); aim = null; },
    destroy() {
      removeEventListener('keydown', kd);
      removeEventListener('keyup', ku);
      removeEventListener('blur', onBlur);
      root.removeEventListener('pointerdown', pd);
      removeEventListener('pointerup', pu);
      removeEventListener('pointercancel', pu);
      root.removeEventListener('contextmenu', cm);
    },
  };
}
