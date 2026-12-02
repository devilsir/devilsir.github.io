// =============================================================================
// game/economy.js — Dinheiro ("créditos", cr) e preços.
// Comerciantes de cada facção compram/vendem itens com multiplicador pela
// reputação (game/factions/state.js → priceMul) e compram gravações da câmera
// (game/camera/footage.js → valor da gravação).
// =============================================================================

import { GEAR_PRICES } from './gear/items.js';

export const CUR = 'cr';
export const fmt = (n) => `${Math.round(n)} ${CUR}`;

/** Valor base de cada item (compra do jogador; a venda paga ~45%). */
export const PRICES = {
  battery: 14,
  almond_water: 28,
  ration: 12,
  tape: 9,
  part: 10,
  wood: 3,
  scrap: 4,
  brick: 4,
  fuel: 8,
  record: 18,
  sunflower_seeds: 22,
  jerry_pamphlet: 2,
  key_hub_02: 90,
  key_hub_05: 110,
  key_hub_37: 130,
  key_hub_arq: 120,
};
Object.assign(PRICES, GEAR_PRICES);
export const SELL_RATE = 0.45;

export class Economy {
  constructor(game) {
    this.game = game;
    this.reset();
  }
  reset() {
    this.money = 15;
  }
  add(n) {
    this.money = Math.max(0, Math.round(this.money + n));
    this.game.ui?.updateMoney?.();
  }
  canPay(n) {
    return this.game.creative?.freeShopping || this.money >= n;
  }
  pay(n) {
    if (this.game.creative?.freeShopping) return true;
    if (this.money < n) return false;
    this.add(-n);
    return true;
  }
  buyPrice(id, faction) {
    return Math.max(1, Math.round((PRICES[id] || 10) * (this.game.factions?.priceMul(faction) ?? 1)));
  }
  sellPrice(id, faction) {
    const mul = this.game.factions?.priceMul(faction) ?? 1;
    return Math.max(1, Math.round(((PRICES[id] || 6) * SELL_RATE) / Math.min(1.6, mul)));
  }
  serialize() {
    return { money: this.money };
  }
  restore(d) {
    this.money = d?.money ?? 15;
  }
}
