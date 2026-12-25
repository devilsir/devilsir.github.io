// =============================================================================
// game/ui/panels.js — quadro de avisos, rádio, leitor de notas, teclado numérico
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { BOARD_REPORTS } from '../lore.js';
import { esc, para } from './ui.js';

const BOARD_REFRESH = 420; // s de jogo até o quadro trocar os trabalhos

export class UIPanels {
  // ---- Quadro de avisos -----------------------------------------------------------
  openBoard() {
    const g = this.game;
    // trabalhos novos de tempos em tempos (o tempo volta atrás ao carregar um save)
    const age = g.time() - (this.boardAt ?? 0);
    if (!this.boardOffers || age > BOARD_REFRESH || age < 0) {
      this.boardAt = g.time();
      this.boardOffers = [g.quests.offer('board'), g.quests.offer('board')].filter(Boolean);
      // evita duas ofertas do mesmo tipo
      if (this.boardOffers.length === 2 && this.boardOffers[0].type === this.boardOffers[1].type) this.boardOffers.pop();
    }
    const reports = [...BOARD_REPORTS].sort(() => Math.random() - 0.5).slice(0, 3);
    const offers = this.boardOffers
      .map((q, i) => `<div class="quest"><b>${esc(q.title)}</b><small>${para(q.desc)}</small><small class="muted">Recompensa: ${esc(g.quests.describeReward(q.reward))}</small>
        <button data-board="${i}">Aceitar</button></div>`)
      .join('');
    this._open(
      'board',
      `<h3>Quadro de avisos</h3>
       <div class="board-reports">${reports.map((r) => `<p class="pinned">${esc(r)}</p>`).join('')}</div>
       <h4>Trabalhos disponíveis</h4>
       ${offers || '<p class="muted">Nenhum trabalho novo por enquanto. O quadro muda a cada poucos minutos.</p>'}
       <div class="row"><button data-act="close">Fechar</button></div>`,
      'panel board'
    );
  }

  // ---- Rádio --------------------------------------------------------------------
  openRadio(msg, pos) {
    const g = this.game;
    g.audio.radio(pos, 3);
    const offer = Math.random() < 0.6 ? g.quests.offer('radio') : null;
    this.radioOffer = offer;
    this._open(
      'radio',
      `<h3>Rádio</h3>
       <p class="radio-text">${esc(msg)}</p>
       ${offer ? `<div class="quest"><b>Chamado: ${esc(offer.title)}</b><small>${para(offer.desc)}</small><small class="muted">Recompensa: ${esc(g.quests.describeReward(offer.reward))}</small><button data-act="radio-accept">Responder ao chamado</button></div>` : ''}
       <div class="row"><button data-act="close">Desligar</button></div>`,
      'panel'
    );
  }

  // ---- Leitor de notas ------------------------------------------------------------
  openReader(title, text) {
    this._open('reader', `<h3>${esc(title)}</h3><div class="paper">${para(text)}</div><div class="row"><button data-act="close">Fechar</button></div>`, 'panel reader');
  }

  // ---- Teclado numérico -----------------------------------------------------------
  openKeypad(num, cb) {
    this.keypad = { num, cb, value: '' };
    this._renderKeypad();
  }
  _renderKeypad(err = false) {
    const k = this.keypad;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'];
    this._open(
      'keypad',
      `<h3>Porta ${esc(k.num)}</h3>
       <div class="kp-display ${err ? 'err' : ''}">${(k.value + '____').slice(0, 4).split('').join(' ')}</div>
       <div class="kp-grid">${keys.map((c) => `<button data-kp="${c}">${c}</button>`).join('')}</div>
       <p class="muted">Digite o código de 4 dígitos (teclado numérico funciona).</p>
       <div class="row"><button data-act="close">Cancelar</button></div>`,
      'panel keypad'
    );
  }
  _keypadInput(c) {
    const k = this.keypad;
    if (!k) return;
    if (c === '⌫') k.value = k.value.slice(0, -1);
    else if (c === 'OK') {
      if (k.value.length < 4) return;
      const ok = k.cb(k.value);
      if (ok) return this.close();
      k.value = '';
      return this._renderKeypad(true);
    } else if (k.value.length < 4) {
      k.value += c;
      this.game.audio.keypad();
    }
    this._renderKeypad();
  }
}
