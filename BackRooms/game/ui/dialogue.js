// =============================================================================
// game/ui/dialogue.js — Conversa com NPCs no estilo RuneScape:
//   1) quem fala aparece num painel de "pergaminho" com o retrato (chathead)
//      e o nome em dourado; barra "Clique para continuar" (Espaço/E/clique);
//   2) "SELECIONE UMA OPÇÃO": lista numerada, 4 por página + "[Mais.]";
//   3) a fala escolhida aparece com o SEU retrato à direita; continua →
//      resposta do NPC.
// Árvore de diálogo: nó = { text, options: [{ label, run: () => nó | null | undefined }] }
// (null fecha; undefined = outra janela assumiu). Retratos: game/ui/portrait.js.
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { esc, para } from './ui.js';
import { renderPortrait, renderPlayerPortrait } from './portrait.js';

const PAGE = 4;
const ROLE = { guard: 'guarda M.E.G.', trader: 'comerciante B.N.T.G.', survivor: 'sobrevivente', missing: 'explorador desaparecido', captain: 'o pirata perdido' };
const SILENT = /^(voltar|\[)/i; // opções "de menu": não viram fala do jogador

export class UIDialogue {
  updateJerryPortrait(dt) {
    if (this.phase !== 'npc' || this.npc.kind !== 'jerry') return;
    this._jerryPortraitT = (this._jerryPortraitT || 0) - dt;
    if (this._jerryPortraitT > 0) return;
    this._jerryPortraitT = .11;
    const image = document.querySelector('.rs-npc .rs-head img');
    const talking = this.npc.talkT > 0 || this.npc.voices.speaking('jerry');
    if (image && (talking || this._jerryPortraitWasTalking)) {
      const frame = safe(() => renderPortrait(this.game, this.npc));
      if (frame) image.src = frame;
    }
    this._jerryPortraitWasTalking = talking;
  }

  openDialogue(npc, node = null) {
    if (this.npc !== npc || this.kind !== 'dialogue') {
      this._faces = { npc: safe(() => renderPortrait(this.game, npc)), me: safe(() => renderPlayerPortrait(this.game)) };
    }
    this.npc = npc;
    this.node = node || npc.dialogue();
    this.page = 0;
    this.phase = 'npc';
    this._renderDialogue();
  }

  _chathead(url, name, color) {
    if (url) return `<div class="rs-head"><img src="${url}" alt="" /></div>`;
    return `<div class="rs-head initial" style="--c:${color || '#c9a13a'}">${esc((name || '?')[0])}</div>`;
  }

  _renderDialogue() {
    const n = this.node;
    const npc = this.npc;
    const g = this.game;
    if (!n) return this.close();
    const role = npc.roleLabel || ROLE[npc.kind] || (npc.member ? 'membro de facção' : '');
    let html;
    if (this.phase === 'npc') {
      html = `<div class="rs-box rs-npc">
        ${this._chathead(this._faces?.npc, npc.name, npc.char?.color)}
        <div class="rs-main">
          <div class="rs-name">${esc(npc.name)}${role ? `<small>${esc(role)}</small>` : ''}</div>
          <div class="rs-text">${para(n.text)}</div>
          <button class="rs-continue" data-act="dlg-continue">Clique aqui para continuar</button>
        </div></div>`;
    } else if (this.phase === 'me') {
      const me = g.player.char;
      html = `<div class="rs-box rs-me">
        <div class="rs-main">
          <div class="rs-name">${esc(me?.name || 'Você')}</div>
          <div class="rs-text">${para(this.said)}</div>
          <button class="rs-continue" data-act="dlg-continue">Clique aqui para continuar</button>
        </div>
        ${this._chathead(this._faces?.me, me?.name, me?.color)}</div>`;
    } else {
      const opts = n.options;
      const pages = Math.max(1, Math.ceil(opts.length / PAGE));
      const more = opts.length > PAGE + 1;
      const start = more ? this.page * PAGE : 0;
      const shown = more ? opts.slice(start, start + PAGE) : opts;
      const rows = shown.map((o, i) => `<button class="rs-opt" data-opt="${start + i}"><span>${i + 1}.</span>${esc(o.label)}</button>`);
      if (more) rows.push(`<button class="rs-opt more" data-act="dlg-more"><span>${shown.length + 1}.</span>[Mais.]</button>`);
      html = `<div class="rs-box rs-select">
        <div class="rs-title">SELECIONE UMA OPÇÃO${more ? `<small>${this.page + 1}/${pages}</small>` : ''}</div>
        <button class="rs-x" data-act="close" title="Fechar (Esc)">✕</button>
        <div class="rs-opts">${rows.join('')}</div></div>`;
    }
    this._open('dialogue', html, 'dialogue rs');
  }

  /** Espaço / E / clique na barra. */
  _continue() {
    if (this.kind !== 'dialogue') return;
    this.game.audio.uiClick();
    if (this.phase === 'npc') {
      if (!this.node.options?.length) return this.close();
      this.phase = 'options';
      return this._renderDialogue();
    }
    if (this.phase === 'me') return this._runChosen();
  }

  _more() {
    const n = this.node.options.length;
    this.page = (this.page + 1) % Math.ceil(n / PAGE);
    this.game.audio.uiClick();
    this._renderDialogue();
  }

  /** Número digitado (1..5) ou clique numa opção. */
  _choose(i) {
    if (this.phase !== 'options') {
      if (this.phase === 'npc' || this.phase === 'me') this._continue();
      return;
    }
    const opts = this.node?.options || [];
    const more = opts.length > PAGE + 1;
    // pelas teclas, o número é relativo à página
    if (this._byKey) {
      this._byKey = false;
      if (more && i === PAGE) return this._more();
      if (more) i += this.page * PAGE;
    }
    const opt = opts[i];
    if (!opt) return;
    this.game.audio.uiClick();
    this.chosen = opt;
    if (SILENT.test(opt.label)) return this._runChosen();
    this.said = opt.label;
    this.phase = 'me';
    this._renderDialogue();
  }

  _runChosen() {
    const opt = this.chosen;
    this.chosen = null;
    if (!opt) return;
    const next = opt.run();
    if (next === undefined) return; // outra janela assumiu
    if (next === null) return this.close();
    this.node = next;
    this.page = 0;
    this.phase = 'npc';
    this._renderDialogue();
  }
}

function safe(fn) {
  try {
    return fn();
  } catch (e) {
    console.warn('[retrato]', e);
    return null;
  }
}
