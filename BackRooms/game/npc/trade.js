// =============================================================================
// game/npc/trade.js — ofertas e execução de trocas
// (extraído de game/npc.js)
// =============================================================================
import { ITEMS, describeItems } from '../items.js';
import { TRADE_POOL, UPGRADE_NAMES } from './data.js';

export function pickOffers(rng) {
  const base = TRADE_POOL.slice(0, 5);
  const rest = TRADE_POOL.slice(5).sort(() => rng() - 0.5).slice(0, 3);
  return [...base.sort(() => rng() - 0.5).slice(0, 3), ...rest];
}

/** Texto de uma oferta de troca. */
export function describeOffer(o) {
  const get = o.upgrade ? o.label || UPGRADE_NAMES[o.upgrade] : describeItems(o.get);
  return { give: describeItems(o.give), get };
}

/** Executa a troca (retorna mensagem). */
export function executeTrade(game, offer) {
  if (offer.upgrade && game.flags.upgrades[offer.upgrade]) return 'Você já tem isso.';
  if (!game.inventory.hasAll(offer.give)) return null;
  game.inventory.removeAll(offer.give);
  if (offer.upgrade) {
    game.flags.upgrades[offer.upgrade] = true;
    return `Você recebeu: ${UPGRADE_NAMES[offer.upgrade]}.`;
  }
  for (const [id, n] of Object.entries(offer.get)) game.inventory.add(id, n);
  return `Você recebeu: ${describeItems(offer.get)}.`;
}
