// =============================================================================
// game/mutators.js — Fitas especiais: regras extras escolhidas no menu (Novo jogo).
// Guardadas em flags.mut = { id: true } (vão no save). mut(game, id) pergunta se a
// regra vale nesta partida; quem usa cada uma:
//   scattered  newGame → scatterFriends() (game/party/house.js)
//   dark       tuneLevel() aqui embaixo
//   pack, ears, poor   game/level/build.js
//   choir      game/echo.js · lens  core/flow.js, gear.js, footage.js
// Fita do dia: game/daily.js sorteia duas pela data.
// Regra nova: uma entrada em MUTATORS + mut(game, 'id') onde ela age.
// =============================================================================
export const MUTATORS = {
  scattered: { name: 'Cada um por si', desc: 'Vocês caem em lugares diferentes. Você começa sozinho e precisa achar os seis.' },
  dark: { name: 'Conta de luz atrasada', desc: 'Mais da metade das lâmpadas está queimada.' },
  pack: { name: 'Alcateia', desc: 'Uma entidade a mais por nível. Elas caçam juntas.' },
  ears: { name: 'Paredes finas', desc: 'As entidades ouvem muito melhor, mas enxergam menos.' },
  lens: { name: 'Só pela lente', desc: 'A filmadora não desliga e ocupa suas mãos: nada de armas. As gravações valem 50% mais.' },
  choir: { name: 'Coro', desc: 'O Eco chama o tempo todo.' },
  poor: { name: 'Bolsos vazios', desc: 'Metade dos itens no chão.' },
};
export const MUT_IDS = Object.keys(MUTATORS);

export const mut = (game, id) => !!game.flags?.mut?.[id];
export const activeMutators = (game) => MUT_IDS.filter((id) => mut(game, id));

/** Regras que mexem no nível já pronto (world.load). */
export function tuneLevel(game, level) {
  if (mut(game, 'dark') && !level.safe && level.id !== 'emergency') {
    let i = level.seed % 7;
    for (const f of level.fixtures) {
      i = (i * 31 + 17) % 101; // sempre as mesmas para a mesma semente
      if (f.style === 'none' || f.type === 'dead' || i > 58) continue;
      f.type = 'dead';
      f.level = 0;
      f.revivable = false;
    }
  }
}
