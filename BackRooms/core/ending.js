// =============================================================================
// core/ending.js — Final opcional: a porta SAÍDA do Nível 0, que só existe com as
// oito fitas perdidas (game/tapes.js). Estado 'ending': tela branca, o texto
// aparece linha a linha, depois os números da partida. "Ficar" volta ao Nível 0
// com tudo o que você tinha; o final não encerra a partida.
// =============================================================================
import { game } from './context.js';
import { rt, $ } from './runtime.js';
import { setState, requestLock, goToMenu } from './flow.js';
import { finishDaily } from '../game/daily.js';

const LINES = [
  'O carpete acaba.',
  'Tem um corredor. O tapete ainda está dobrado onde você tropeçou.',
  'A luz da cozinha está acesa. O jantar esfriou, mas não faz tanto tempo assim.',
  'Eles olham para você. Contam os pratos. Contam de novo.',
  '"Onde você estava?"',
  'Você abre a boca para responder e percebe que decorou a história inteira, na ordem certa, sem errar nada.',
  'Na estante, entre as fitas da família, tem uma que ninguém lembra de ter gravado. Na etiqueta, com a sua letra: FITA 0.',
];

let timers = [];

export function startEnding() {
  if (rt.state === 'ending') return;
  if (game.footage.recording) game.footage.toggleRecord();
  game.stats.add('endings');
  game.stats.check();
  game.flags.ended = true;
  setState('ending');
  game.ui.showHUD(false);
  if (document.pointerLockElement) document.exitPointerLock();
  game.audio.escape?.();
  game.audio.duckTo?.(0.1, 60, 1.5);
  const s = game.stats.run;
  const t = Math.floor(rt.gameTime);
  const lines = [...LINES];
  // sentaram os sete em volta do fogo (game/party/camp.js): a mesa também lembra
  if (game.flags.dinner) lines.splice(3, 0, 'No meio da mesa, entre os pratos, há uma lata de ração amassada e preta de fumaça. Ninguém sabe de onde veio. Ninguém tira.');
  $('ending-lines').innerHTML = lines.map((l) => `<p>${l}</p>`).join('');
  $('ending-stats').textContent = `${Math.floor(t / 3600)} h ${Math.floor((t % 3600) / 60)} min · ${game.flags.discovered.size} ${game.flags.discovered.size === 1 ? 'lugar' : 'lugares'} · ${((s.meters || 0) / 1000).toFixed(1).replace('.', ',')} km andados · lembrado ${game.remembrance.count}× · ${game.quests.done.length} ${game.quests.done.length === 1 ? 'missão' : 'missões'}${game.flags.daily ? ` · ${finishDaily(game)}` : ''}`;
  const el = $('ending');
  el.classList.remove('done');
  el.classList.add('show');
  const ps = [...$('ending-lines').children];
  timers = ps.map((p, i) => setTimeout(() => p.classList.add('on'), 1800 + i * 3400));
  timers.push(setTimeout(showAll, 1800 + ps.length * 3400 + 600));
}

/** Clique/tecla durante o texto: mostra tudo de uma vez. */
export function showAll() {
  timers.forEach(clearTimeout);
  timers = [];
  for (const p of $('ending-lines').children) p.classList.add('on');
  $('ending').classList.add('done');
}

function close() {
  timers.forEach(clearTimeout);
  $('ending').classList.remove('show');
  game.audio.duckTo?.(1, 0, 1.5);
}

export function bindEnding() {
  $('ending').addEventListener('click', (e) => {
    if (!e.target.closest('button')) showAll();
  });
  $('ending-stay-btn').addEventListener('click', () => {
    close();
    game.world.load('lobby');
    game.ui.showHUD(true);
    game.postfx.uniforms.uFade.value = 1;
    setState('playing');
    requestLock();
    game.toast('Você deu um passo para trás. O zumbido te reconhece.', 5);
  });
  $('ending-menu-btn').addEventListener('click', () => {
    close();
    goToMenu();
  });
}
