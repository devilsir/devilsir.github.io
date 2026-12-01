// =============================================================================
// core/runtime.js — Estado mutável do "app" compartilhado entre os módulos de
// core/ (máquina de estados, tempos, teclas pressionadas, alvo de interação).
// Os sistemas de jogo leem `game.state`; aqui fica o resto.
// =============================================================================
export const rt = {
  state: 'menu',
  realTime: 0,
  /** tempo de jogo (salvo no save) */
  gameTime: 0,
  lockedOnce: false,
  pendingPause: false,
  cutscene: null,
  pausedFrom: null, // 'intro' quando a pausa foi aberta durante a introdução
  deathT: 0,
  deathCause: null,
  restT: 0,
  rememberT: 0,
  rememberInfo: null,
  interactTarget: null,
  /** KeyboardEvent.code → pressionada */
  keys: Object.create(null),
  modelsReady: false,
};

export const $ = (id) => document.getElementById(id);
