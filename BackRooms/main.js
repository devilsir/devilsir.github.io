// =============================================================================
// main.js — Ponto de entrada. Só liga as peças; a lógica fica em core/:
//   core/renderer.js   renderer, cena, câmera, luzes, qualidade
//   core/context.js    objeto `game` + todos os sistemas
//   core/flow.js       estados (menu, novo jogo, carregar, pausa, descanso…)
//   core/loop.js       loop por frame
//   core/input.js      teclado e mouse
//   core/death.js      morte e "lembrança"
//   core/interact.js   interação, coleta, recompensas
//   core/menu.js       botões das telas + boot
//   core/options.js    painel de Opções e resolução dinâmica
//   core/struggle.js   agarrão (soltar-se de uma entidade)
//   core/gamepad.js    controle
//   core/ending.js     final opcional
// Veja README.md para o mapa completo dos arquivos.
// =============================================================================
import { game } from './core/context.js';
import { rt } from './core/runtime.js';
import { lookPivot } from './core/renderer.js';
import { step, startLoop } from './core/loop.js';
import { bindInput } from './core/input.js';
import { bindMenus, boot } from './core/menu.js';
import { newGame, beginPlay, setState } from './core/flow.js';

bindInput();
bindMenus();
boot();
startLoop();

// utilitários de depuração no console do navegador (o modo criativo tem um console próprio: tecla ')
window.__backrooms = {
  game,
  get state() {
    return rt.state;
  },
  setState,
  newGame,
  beginPlay,
  /** Avança a simulação n passos de dt (sem renderizar, exceto o último). */
  step: (n = 1, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) step(dt, i === n - 1);
  },
  keys: rt.keys,
  teleport: (id, variant) => game.world.transition(variant ? { biome: id, variant } : id, { effect: 'door' }),
  load: (id, variant) => game.world.load(id, { variant }),
  cmd: (line) => game.creative.run(line),
  lookPivot,
};
