// =============================================================================
// game/ui/input.js — cliques e teclas dentro das janelas
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { ITEMS, useItem } from '../items.js';
import { describeOffer, executeTrade } from '../npc/index.js';
import { NOTES, BOARD_REPORTS } from '../lore.js';
import { arcadeKey } from '../arcade.js';

export class UIInput {
  // ---------------------------------------------------------------------------
  // Entrada
  // ---------------------------------------------------------------------------
  _onClick(e) {
    const g = this.game;
    const b = e.target.closest('button');
    // conversa: clicar em qualquer lugar do painel de fala mostra tudo
    if (this.kind === 'dialogue' && !b && this.phase !== 'options' && e.target.closest('.tk-box')) return this._continue();
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.act === 'dlg-log') return this._toggleLog();
    if (d.opt !== undefined) return this._choose(+d.opt);
    if (d.trade !== undefined) {
      const msg = executeTrade(g, this.npc.offers[+d.trade]);
      if (msg) g.audio.pickup();
      return this._renderTrade(msg || 'Você não tem o suficiente.');
    }
    if (d.ttab) {
      this.tradeTab = d.ttab;
      return this._renderTrade();
    }
    if (d.buy) return this._shop('buy', d.buy);
    if (d.sell) return this._shop('sell', d.sell);
    if (d.sellclip !== undefined) return this._shop('clip', d.sellclip);
    if (d.use) {
      const it = ITEMS[d.use];
      if (it.weapon || it.quick >= 5) {
        this.close(); // empunhar/arremessar: volta para o jogo
        useItem(g, d.use);
        return;
      }
      useItem(g, d.use);
      return this.openInventory();
    }
    if (d.tab) return this.openJournal(d.tab);
    if (d.tape) return g.tapes.play(d.tape);
    if (d.note) {
      const n = NOTES.find((x) => x.id === d.note) || g.flags.codeNotes[d.note];
      if (n) return this.openReader(n.title, n.text);
    }
    if (d.board !== undefined) {
      const q = this.boardOffers[+d.board];
      if (g.quests.active.length >= 5) return g.toast('Você já tem missões demais.');
      g.quests.accept(q);
      this.boardOffers.splice(+d.board, 1);
      return this.openBoard();
    }
    if (d.kp) return this._keypadInput(d.kp);
    if (d.act === 'radio-accept' && this.radioOffer) {
      g.quests.accept(this.radioOffer);
      this.radioOffer = null;
      return this.close();
    }
    if (d.act === 'arcade-again') return this.arcadeStart?.();
    if (d.act === 'back-dialogue') return this.openDialogue(this.npc);
    if (d.act === 'close') return this.close();
  }

  /** Teclas enquanto um modal está aberto. Retorna true se consumiu. */
  handleKey(e) {
    if (!this.kind) return false;
    const k = e.code;
    if (k === 'Escape') return this.close(), true;
    if (this.kind === 'arcade') return arcadeKey(k) || k === 'Tab';
    if (this.kind === 'inventory' && k === 'Tab') return this.close(), true;
    if (this.kind === 'journal' && k === 'KeyJ') return this.close(), true;
    if (this.kind === 'journal' && k === 'KeyM') return this.tab === 'map' ? this.close() : this.openJournal('map'), true;
    const digit = k.startsWith('Digit') ? k.slice(5) : k.startsWith('Numpad') && /\d/.test(k.slice(6)) ? k.slice(6) : null;
    if (this.kind === 'keypad') {
      if (digit) this._keypadInput(digit);
      else if (k === 'Backspace') this._keypadInput('⌫');
      else if (k === 'Enter' || k === 'NumpadEnter') this._keypadInput('OK');
      return true;
    }
    if (this.kind === 'dialogue') {
      if (k === 'ArrowDown' || k === 'ArrowRight') return this._focusOption(1), true;
      if (k === 'ArrowUp' || k === 'ArrowLeft') return this._focusOption(-1), true;
      if (e.repeat) return true;
      if (k === 'Enter' && document.activeElement?.closest?.('.tk-opt')) return false; // o foco escolhe
      if (k === 'Space' || k === 'KeyE' || k === 'Enter') return this._continue(), true;
      if (k === 'KeyH') return this._toggleLog(), true;
      if (digit) this._choose(+digit - 1);
      return true;
    }
    if (this.kind === 'inventory' && digit) {
      const id = Object.keys(ITEMS).find((i) => ITEMS[i].quick === +digit);
      if (id) {
        useItem(this.game, id);
        this.openInventory();
      }
      return true;
    }
    return k === 'Tab';
  }
}
