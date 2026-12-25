// =============================================================================
// game/difficulty.js — Dificuldades (escolhida no menu, salva em flags.difficulty).
//   speed/sense → velocidade e percepção das entidades
//   drain       → gasto de sanidade e energia
//   hazards     → chance de entidades extras (level/build.js)
//   loot        → quantidade de itens no chão
//   grabs       → s de espera entre duas chances de se soltar (Infinity = nunca)
//   grabHits    → toques em E para se soltar em `grabTime` segundos
//   mapYou      → o mapa mostra onde você está
// Para criar outra: acrescente uma entrada (o menu lê esta lista).
// =============================================================================
export const DIFFICULTIES = {
  easy: { name: 'Explorador', desc: 'Entidades mais lentas e distraídas, mais itens. Para passear.', speed: 0.86, sense: 0.65, drain: 0.6, hazards: 0.4, loot: 1.35, grabs: 40, grabHits: 8, grabTime: 3.4, mapYou: true, smiler: 0.6 },
  normal: { name: 'Normal', desc: 'O jogo como foi pensado.', speed: 1, sense: 1, drain: 1, hazards: 1, loot: 1, grabs: 120, grabHits: 13, grabTime: 3, mapYou: true, smiler: 1 },
  hard: { name: 'Pesadelo', desc: 'Entidades rápidas e atentas, menos itens, mapa sem a sua posição e quase nenhuma chance de se soltar.', speed: 1.1, sense: 1.45, drain: 1.35, hazards: 1.8, loot: 0.7, grabs: 420, grabHits: 18, grabTime: 3, mapYou: false, smiler: 1.6 },
};

/** Dificuldade da partida atual. */
export const difficulty = (game) => DIFFICULTIES[game.flags?.difficulty] || DIFFICULTIES.normal;

/** Ajusta uma entidade recém-criada (cada Stalker tem a sua cópia de `o`). */
export function tuneEntity(e, d) {
  for (const k in e.o.speed) e.o.speed[k] *= d.speed;
  e.o.alertRate = d.sense;
  if (!e.o.freezeWhenSeen) e.o.sight *= Math.min(1.25, Math.sqrt(d.sense));
}
