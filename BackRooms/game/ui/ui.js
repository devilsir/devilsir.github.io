// =============================================================================
// game/ui/ui.js — Interface DOM: HUD discreto (sem minimapa: o mapa é desenhado
// à mão no diário, tecla M), cartão de título dos biomas, prompts, avisos e
// janelas modais (diálogo, troca, inventário, diário, quadro de avisos, rádio,
// leitor de notas, conquistas e teclado numérico).
// Modais liberam o cursor e pausam o mundo; Esc fecha.
// =============================================================================
import { ITEMS, useItem } from '../items.js';
import { describeOffer, executeTrade } from '../npc/index.js';
import { BIOMES, HUB_DOORS } from '../biomes.js';
import { NOTES, BOARD_REPORTS } from '../lore.js';
import { applyMixins } from './../../engine/mixin.js';
import { UIHud } from './hud.js';
import { UIDialogue } from './dialogue.js';
import { UITrade } from './trade.js';
import { UIInventory } from './inventory.js';
import { UIJournal } from './journal.js';
import { UIPanels } from './panels.js';
import { UIInput } from './input.js';

export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const para = (s) => esc(s).replace(/\n/g, '<br>');

export class UI {
  constructor(game) {
    this.game = game;
    this.el = {
      hud: $('hud'),
      biome: $('biome-label'),
      prompt: $('prompt'),
      toast: $('toast'),
      quick: $('quick'),
      detector: $('detector'),
      title: $('title-card'),
      modal: $('modal'),
      body: $('modal-body'),
      skip: $('skip-hint'),
      meters: {
        battery: $('m-battery'),
        stamina: $('m-stamina'),
        sanity: $('m-sanity'),
        energy: $('m-energy'),
      },
    };
    this.toasts = [];
    this.titleT = 0;
    this.lastPrompt = null;
    this.kind = null; // modal aberto
    this.node = null;
    this.npc = null;
    this.keypad = null;
    this.cache = {};
    this.el.modal.addEventListener('click', (e) => this._onClick(e));
    game.inventory.onChange(() => this.updateQuick());
  }

  // ---------------------------------------------------------------------------
  // Modais
  // ---------------------------------------------------------------------------
  get isOpen() {
    return !!this.kind;
  }

  _open(kind, html, cls = '') {
    const wasOpen = this.isOpen;
    this.kind = kind;
    this.el.body.className = `modal-body ${cls}`;
    this.el.body.innerHTML = html;
    this.el.modal.classList.add('show');
    if (!wasOpen) this.game.enterModal();
  }

  close() {
    if (!this.kind) return;
    this.kind = null;
    this.node = null;
    this.npc = null;
    this.keypad = null;
    this.phase = null;
    this.el.modal.classList.remove('show');
    this.game.audio.uiClick();
    this.game.exitModal();
    this._endTalk();
  }

}

applyMixins(UI, UIHud, UIDialogue, UITrade, UIInventory, UIJournal, UIPanels, UIInput);
