// =============================================================================
// game/seeds.js — Semente da partida. Um texto (digitado no menu ou sorteado) vira
// um número; a planta de cada nível sai dele + o id do nível + a quantas vezes
// você já entrou ali. Mesma semente = mesmas plantas na mesma ordem de visitas
// (itens, eventos e pessoas continuam aleatórios).
// =============================================================================
/** Texto → inteiro de 32 bits (FNV-1a). */
export function hashText(s) {
  let h = 0x811c9dc5;
  for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 0x01000193);
  h ^= h >>> 15;
  return Math.imul(h, 0x2c1b3c6d) >>> 0;
}

/** Semente curta e fácil de ditar para um amigo. */
export const randomSeedText = () => String(Math.floor(100000 + Math.random() * 900000));

/** Semente da próxima planta de `id` nesta partida. */
export function nextSeed(flags, id) {
  if (!flags?.seedText) return (Math.random() * 0xffffffff) >>> 0; // menu e saves antigos
  const visits = (flags.seedVisits ||= {});
  visits[id] = (visits[id] || 0) + 1;
  return hashText(`${flags.seedText}|${id}|${visits[id]}`);
}
