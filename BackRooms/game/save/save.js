// =============================================================================
// game/save/save.js — Até 4 saves no localStorage do navegador + tela de slots.
// - save(slot) / load(slot) / remove(slot) / info(slot)
// - openSlots('save'|'load'): janela com os 4 slots (miniatura, nível, tempo,
//   data, criativo). Abre pelo menu principal (Carregar), pela pausa
//   (Salvar/Carregar), F5 (salvar) e F9 (carregar).
// Se o navegador recusar por falta de espaço, salva de novo sem as miniaturas
// das gravações.
// =============================================================================
import { serializeGame, SAVE_VERSION } from './serialize.js';

export const SLOTS = 4;
const KEY = (i) => `backrooms.save.${i}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hms = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export class SaveSystem {
  /**
   * @param {object} game
   * @param {{getRt:() => object, loadInto:(data:object) => void}} hooks
   */
  constructor(game, hooks) {
    this.game = game;
    this.hooks = hooks;
    this.el = document.getElementById('slots');
    this.el.addEventListener('click', (e) => this._onClick(e));
    this.mode = null;
    this.lastSlot = 0;
  }

  info(i) {
    try {
      const raw = localStorage.getItem(KEY(i));
      if (!raw) return null;
      const d = JSON.parse(raw);
      return { label: d.label, playTime: d.playTime, date: d.date, creative: !!d.creative?.active, thumb: d.thumb, money: d.economy?.money ?? 0, clips: d.footage?.clips?.length || 0, v: d.v };
    } catch (e) {
      return null;
    }
  }

  canSave() {
    const g = this.game;
    return !!g.world.current && ['playing', 'paused', 'ui', 'console'].includes(g.state) && !g.world.busy && g.world.current.id !== 'emergency';
  }

  save(i) {
    const g = this.game;
    if (!this.canSave()) {
      g.toast?.('Não dá para salvar agora.', 2);
      return false;
    }
    const data = serializeGame(g, this.hooks.getRt());
    const write = (d) => localStorage.setItem(KEY(i), JSON.stringify(d));
    try {
      write(data);
    } catch (e) {
      try {
        for (const c of data.footage?.clips || []) c.thumb = null;
        write(data);
        g.toast?.('Salvo sem as miniaturas das gravações (pouco espaço).', 3);
      } catch (e2) {
        g.toast?.('Sem espaço para salvar. Apague um slot.', 3);
        return false;
      }
    }
    this.lastSlot = i;
    g.toast?.(`Jogo salvo no slot ${i + 1}.`, 2);
    return true;
  }

  load(i) {
    let d;
    try {
      d = JSON.parse(localStorage.getItem(KEY(i)) || 'null');
    } catch (e) {
      d = null;
    }
    if (!d) return false;
    if (d.v > SAVE_VERSION) {
      this.game.toast?.('Save de uma versão mais nova do jogo.', 3);
      return false;
    }
    this.lastSlot = i;
    this.closeSlots(true);
    this.hooks.loadInto(d);
    return true;
  }

  remove(i) {
    localStorage.removeItem(KEY(i));
  }

  // ---------------------------------------------------------------------------
  // Janela de slots
  // ---------------------------------------------------------------------------
  openSlots(mode) {
    this.mode = mode;
    this.confirmDelete = null;
    this._render();
    this.el.classList.add('show');
    if (document.pointerLockElement) document.exitPointerLock();
  }

  closeSlots(silent = false) {
    if (!this.mode) return;
    this.mode = null;
    this.el.classList.remove('show');
    if (!silent) this.hooks.onClose?.();
  }

  get open() {
    return !!this.mode;
  }

  _render() {
    const saving = this.mode === 'save';
    const canSave = this.canSave();
    const cards = [];
    for (let i = 0; i < SLOTS; i++) {
      const s = this.info(i);
      const thumb = s?.thumb ? `<img src="${s.thumb}" alt="">` : `<div class="slot-empty">${s ? 'sem imagem' : 'VAZIO'}</div>`;
      const meta = s
        ? `<b>${esc(s.label)}</b><small>${hms(s.playTime || 0)} jogados · ${new Date(s.date).toLocaleString('pt-BR')}</small><small>${s.money} cr · ${s.clips} gravações${s.creative ? ' · <span class="tag">CRIATIVO</span>' : ''}</small>`
        : '<b>Slot vazio</b><small>—</small>';
      const actions = [];
      if (saving) actions.push(`<button data-save="${i}" ${canSave ? '' : 'disabled'} class="primary">${s ? 'Sobrescrever' : 'Salvar aqui'}</button>`);
      else actions.push(`<button data-load="${i}" ${s ? '' : 'disabled'} class="primary">Carregar</button>`);
      if (s) actions.push(this.confirmDelete === i ? `<button data-del="${i}" class="danger">Confirmar?</button>` : `<button data-askdel="${i}">Apagar</button>`);
      cards.push(`<div class="slot ${s ? '' : 'empty'}"><div class="slot-thumb">${thumb}<span class="slot-n">${i + 1}</span></div><div class="slot-meta">${meta}</div><div class="slot-actions">${actions.join('')}</div></div>`);
    }
    this.el.innerHTML = `<div class="slots-panel">
      <h3>${saving ? 'Salvar jogo' : 'Carregar jogo'}</h3>
      ${saving && !canSave ? '<p class="muted">Não dá para salvar agora (transição ou Nível !).</p>' : ''}
      <div class="slot-list">${cards.join('')}</div>
      <div class="row"><button data-slots-close>Voltar <kbd>Esc</kbd></button></div>
    </div>`;
  }

  _onClick(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    this.game.audio?.uiClick?.();
    if (d.save !== undefined) {
      this.save(+d.save);
      return this._render();
    }
    if (d.load !== undefined) return this.load(+d.load);
    if (d.askdel !== undefined) {
      this.confirmDelete = +d.askdel;
      return this._render();
    }
    if (d.del !== undefined) {
      this.remove(+d.del);
      this.confirmDelete = null;
      return this._render();
    }
    if (d.slotsClose !== undefined) this.closeSlots();
  }

  handleKey(e) {
    if (!this.mode) return false;
    if (e.code === 'Escape') this.closeSlots();
    return true;
  }
}

export { hms };
