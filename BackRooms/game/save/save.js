// =============================================================================
// game/save/save.js — Até 4 saves no localStorage do navegador + tela de slots.
// - AUTOSAVE: slot 'auto', ~4 s depois de entrar num nível e a cada 3 min, nunca
//   durante uma perseguição. Ao começar a salvar OUTRA partida, o automático
//   anterior passa para o slot 'old' (não some). Desliga nas Opções.
// - latest(): o save mais recente (botão "Continuar" do menu)
// - save(slot) / load(slot) / remove(slot) / info(slot)
// - openSlots('save'|'load'): janela com os 4 slots (miniatura, nível, tempo,
//   data, criativo). Abre pelo menu principal (Carregar), pela pausa
//   (Salvar/Carregar), F5 (salvar) e F9 (carregar).
// Se o navegador recusar por falta de espaço, salva de novo sem as miniaturas
// das gravações.
// =============================================================================
import { serializeGame, SAVE_VERSION } from './serialize.js';
import { settings } from '../settings.js';
import { DIFFICULTIES } from '../difficulty.js';

export const SLOTS = 4;
const AUTO_EVERY = 180; // s
const AUTO_NAMES = { auto: 'Automático', old: 'Automático da partida anterior' };
/** "2" → 2, "auto" → "auto". */
const slotId = (s) => (Number.isNaN(+s) ? s : +s);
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
    this.autoT = AUTO_EVERY;
  }

  /** Pede um autosave para daqui a pouco (entrou num nível). */
  queueAuto() {
    this.autoT = Math.min(this.autoT, 4);
  }
  /** Por frame, jogando. danger: perseguição, queda… espera passar. */
  tick(dt, danger) {
    this.autoT -= dt;
    if (this.autoT > 0) return;
    if (danger) this.autoT = 3;
    else this.auto();
  }
  auto() {
    this.autoT = AUTO_EVERY;
    if (!settings.autosave || !this.canSave()) return false;
    const run = this.game.flags.runId || 'antiga';
    try {
      if (this.autoRun !== run) {
        const prev = localStorage.getItem(KEY('auto'));
        if (prev && (JSON.parse(prev).flags?.runId || 'antiga') !== run) localStorage.setItem(KEY('old'), prev);
        this.autoRun = run;
      }
    } catch (e) {
      /* sem espaço para guardar o anterior */
    }
    return this.save('auto', true);
  }
  /** Save mais recente: { slot, info } ou null. */
  latest() {
    let best = null;
    for (const slot of [0, 1, 2, 3, 'auto', 'old']) {
      const info = this.info(slot);
      if (info && (!best || info.date > best.info.date)) best = { slot, info };
    }
    return best;
  }

  info(i) {
    try {
      const raw = localStorage.getItem(KEY(i));
      if (!raw) return null;
      const d = JSON.parse(raw);
      return { label: d.label, playTime: d.playTime, date: d.date, creative: !!d.creative?.active, thumb: d.thumb, money: d.economy?.money ?? 0, clips: d.footage?.clips?.length || 0, difficulty: DIFFICULTIES[d.flags?.difficulty]?.name || '', v: d.v };
    } catch (e) {
      return null;
    }
  }

  canSave() {
    const g = this.game;
    return !!g.world.current && ['playing', 'paused', 'ui', 'console'].includes(g.state) && !g.world.busy && g.world.current.id !== 'emergency';
  }

  save(i, silent = false) {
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
        if (!silent) g.toast?.('Salvo sem as miniaturas das gravações (pouco espaço).', 3);
      } catch (e2) {
        if (!silent || !this.warned) g.toast?.('Sem espaço para salvar. Apague um slot.', 3);
        this.warned = true;
        return false;
      }
    }
    if (silent) {
      const el = document.getElementById('autosave');
      el?.classList.remove('on');
      void el?.offsetWidth;
      el?.classList.add('on');
      return true;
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
    if (i === 'auto') this.autoRun = null;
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
    const ids = saving ? [] : ['auto', 'old'].filter((i) => this.info(i));
    for (let i = 0; i < SLOTS; i++) ids.push(i);
    for (const i of ids) {
      const s = this.info(i);
      const thumb = s?.thumb ? `<img src="${s.thumb}" alt="">` : `<div class="slot-empty">${s ? 'sem imagem' : 'VAZIO'}</div>`;
      const meta = s
        ? `<b>${esc(s.label)}</b><small>${hms(s.playTime || 0)} jogados · ${new Date(s.date).toLocaleString('pt-BR')}</small><small>${s.money} cr · ${s.clips} gravações${s.difficulty ? ` · ${s.difficulty}` : ''}${s.creative ? ' · <span class="tag">CRIATIVO</span>' : ''}</small>${AUTO_NAMES[i] ? `<small class="tag">${AUTO_NAMES[i]}</small>` : ''}`
        : '<b>Slot vazio</b><small>—</small>';
      const actions = [];
      if (saving) actions.push(`<button data-save="${i}" ${canSave ? '' : 'disabled'} class="primary">${s ? 'Sobrescrever' : 'Salvar aqui'}</button>`);
      else actions.push(`<button data-load="${i}" ${s ? '' : 'disabled'} class="primary">Carregar</button>`);
      if (s) actions.push(this.confirmDelete === i ? `<button data-del="${i}" class="danger">Confirmar?</button>` : `<button data-askdel="${i}">Apagar</button>`);
      cards.push(`<div class="slot ${s ? '' : 'empty'}"><div class="slot-thumb">${thumb}<span class="slot-n">${AUTO_NAMES[i] ? 'A' : i + 1}</span></div><div class="slot-meta">${meta}</div><div class="slot-actions">${actions.join('')}</div></div>`);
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
    if (d.load !== undefined) return this.load(slotId(d.load));
    if (d.askdel !== undefined) {
      this.confirmDelete = slotId(d.askdel);
      return this._render();
    }
    if (d.del !== undefined) {
      this.remove(slotId(d.del));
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
