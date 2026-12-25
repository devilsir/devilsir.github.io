// =============================================================================
// game/ui/dialogue.js — A conversa.
//   - a câmera se aproxima e fecha no rosto de quem fala (talk-camera.js);
//   - o texto sai no ritmo da voz (game/voice/player.js), um parágrafo por vez;
//   - as respostas aparecem embaixo, numeradas, com um sinal do que são; as que
//     você já usou ficam apagadas. O que você escolhe também é dito, na sua voz;
//   - medidor de amizade ao lado do nome; H abre o que já foi dito.
// Teclas: Espaço/E/clique = mostrar tudo · 1–9 ou setas + Enter = responder ·
//         H = histórico · Esc sai. Controle: direcional, A, Y (histórico), B.
//
// Nó: { text, options: [{ label, run, say?, tone? }], mood? }
//   text   parágrafos separados por linha em branco; (entre parênteses) = pensamento;
//          com narração e "aspas", só as aspas são faladas (game/voice/parts.js)
//   run()  → nó | null (fecha) | undefined (outra janela assumiu)
//   say    o que você diz, se for diferente do label ('' = calado)
//   tone   trade | job | gift | join | talk | bad | leave (senão, adivinhado pelo label)
//   mood   yes | no | happy | angry | scared (gesto e rosto de quem fala)
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { esc } from './ui.js';
import { beats, spokenPart } from '../voice/parts.js';
import { npcKey, tierOf } from '../factions/friendship.js';
import { FACTIONS } from '../factions/data.js';
import { TalkCamera } from './talk-camera.js';

const ROLE = { guard: 'guarda M.E.G.', trader: 'comerciante B.N.T.G.', survivor: 'sobrevivente', missing: 'desaparecido', captain: 'o pirata perdido' };
const SILENT = /^(voltar|\[|\(|continuar$|confirmar)/i; // opções "de menu": você não diz nada
const TONES = [
  ['leave', /^(até mais|tchau|preciso ir|se cuida|nada, deixa|voltar|\[sair|ir embora|bons ventos|agora não|boa sorte|bom te ver|espera aqui\. eu)/i],
  ['trade', /negociar|compra|vend|trocar\?/i],
  ['job', /trabalho|entregar|aceito|o que você pediu/i],
  ['gift', /trouxe uma coisa|^dar |água de amêndoas\.|sementes/i],
  ['join', /vir com a gente|vem com a gente|vem comigo|grupo|seguindo/i],
  ['bad', /provocar|roubar|confusão|feio|falar mal|atac/i],
];
const ICON = { leave: '↩', trade: '⇄', job: '★', gift: '♥', join: '＋', bad: '!', talk: '›' };
const toneOf = (o) => o.tone || TONES.find(([, re]) => re.test(o.label))?.[0] || 'talk';
const clean = (s) => s.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
/** Texto na tela: pensamentos/avisos em itálico apagado. */
const paint = (s) => esc(s).replace(/\(([^)]*)(\)|$)/g, '<i>($1$2</i>').replace(/\n/g, '<br>');

export class UIDialogue {
  openDialogue(npc, node = null) {
    const again = this.npc === npc && this.kind === 'dialogue';
    this.npc = npc;
    if (!again) {
      this.talkCam ||= new TalkCamera(this.game);
      if (this.talkCam.npc !== npc) this.talkCam.start(npc); // voltando da troca, a câmera já está nele
      this.log = [];
      this.logOpen = false;
      this._aff = this._affinity();
      this.game.audio.duckTo?.(0.4, 600, 0.5);
      document.body.classList.add('talking');
    }
    this._goto(node || npc.dialogue());
  }

  /** Quem fala mudou de corpo no meio da conversa (NPC que entrou no grupo). */
  swapTalker(who) {
    if (this.kind !== 'dialogue') return;
    this.npc = who;
    if (this.talkCam?.npc) this.talkCam.npc = who;
  }

  /** Mostra um nó desde o começo. */
  _goto(node) {
    this.node = node;
    if (!node) return this.close();
    this.beats = beats(node.text);
    this.bi = -1;
    this.phase = 'npc';
    this.talking = false;
    this._renderDialogue();
    this._nextBeat();
  }

  _nextBeat() {
    const b = this.beats[++this.bi];
    if (!b) return this._showOptions();
    this.shown = 0;
    this.hold = 0;
    const el = document.createElement('p');
    this.el.body.querySelector('.tk-text')?.append(el);
    this._line = el;
    let dur = 0;
    if (!b.aside && !this.npc.selfVoiced) {
      const v = this.game.voice.say(this.npc, b.text, {});
      dur = v.real ? v.dur : 0;
      this.log.push({ who: this.npc.name, text: b.text, me: false });
    } else this.log.push({ who: this.npc.name, text: b.text, me: false });
    this.talking = !b.aside;
    this.voiceLeft = dur;
    this.cps = dur ? Math.max(16, Math.min(60, (b.text.length / dur) * 1.12)) : b.aside ? 70 : 42;
    if (this.beats[this.bi + 1]) this.game.voice.preload(this.npc, this.beats[this.bi + 1].text);
  }

  /** Quadro a quadro enquanto a conversa está aberta (core/loop.js, estado 'ui'). */
  tickTalk(dt) {
    this.talkCam?.update(dt);
    if (this.phase === 'me') {
      this.meT -= dt;
      if (this.meT <= 0) this._runChosen();
      return;
    }
    this.voiceLeft = Math.max(0, (this.voiceLeft || 0) - dt);
    if (this.phase === 'options') {
      this.talking = this.voiceLeft > 0;
      return;
    }
    const b = this.beats[this.bi];
    if (!b) return;
    if (this.shown < b.text.length) {
      // pausa na pontuação, como quem respira
      const c = b.text[Math.floor(this.shown) - 1];
      const rate = /[.!?…]/.test(c) ? 0.28 : /[,;:]/.test(c) ? 0.5 : 1;
      this.shown = Math.min(b.text.length, this.shown + this.cps * rate * dt);
      const n = Math.floor(this.shown);
      if (this._line) this._line.innerHTML = `${paint(b.text.slice(0, n))}<span class="ghost">${esc(b.text.slice(n))}</span>`;
      return;
    }
    if (!this.voiceLeft) this.talking = false;
    this.hold += dt;
    const last = this.bi >= this.beats.length - 1;
    // últimas palavras: as respostas já podem aparecer enquanto a voz termina
    if (last ? this.voiceLeft < 0.6 : this.voiceLeft <= 0 && this.hold > 0.35) this._nextBeat();
  }

  /** Mostra o texto todo de uma vez. */
  _reveal() {
    const box = this.el.body.querySelector('.tk-text');
    if (box) box.innerHTML = this.beats.map((b) => `<p>${paint(b.text)}</p>`).join('');
    for (const b of this.beats.slice(this.bi + 1)) this.log.push({ who: this.npc.name, text: b.text, me: false });
    this.bi = this.beats.length;
    this._showOptions();
  }

  _affinity() {
    const n = this.npc;
    const key = n && (n.faction || n.char?.id || n.friendId) && n.faction !== 'none' ? npcKey(n) : null;
    return key ? Math.round(this.game.factions.npcAffinity(key)) : null;
  }

  _head() {
    const n = this.npc;
    const role = n.roleLabel || ROLE[n.kind] || (n.member ? FACTIONS[n.faction]?.name : '') || '';
    const aff = this._affinity();
    let meter = '';
    if (aff !== null) {
      const t = tierOf(aff);
      const d = aff - (this._aff ?? aff);
      this._aff = aff;
      const st = n.faction && FACTIONS[n.faction] && !FACTIONS[n.faction].neutral ? ` · ${FACTIONS[n.faction].name}: ${this.game.factions.stance(n.faction).label}` : '';
      meter = `<div class="tk-aff" title="Amizade ${aff >= 0 ? '+' : ''}${aff}${st}"><i style="--v:${(aff + 100) / 2}%;--c:${t.color}"></i><small>${t.label}${st}</small>${d ? `<b class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</b>` : ''}</div>`;
    }
    const color = n.char?.color || FACTIONS[n.faction]?.hex || '#e8c35a';
    return `<div class="tk-head"><span class="tk-name" style="--c:${color}">${esc(n.name)}</span>${role ? `<span class="tk-role">${esc(role)}</span>` : ''}${meter}
      <span class="tk-tools"><button type="button" data-act="dlg-log" title="O que já foi dito (H)">histórico</button><button type="button" data-act="close" title="Encerrar (Esc)">✕</button></span></div>`;
  }

  _renderDialogue() {
    if (!this.node) return this.close();
    const me = this.game.party.controlled;
    const said = this.phase === 'me' ? `<div class="tk-me"><b style="color:${me.color}">${esc(me.name)}</b> ${esc(this.said)}</div>` : '';
    this._open('dialogue', `<div class="tk-box">${this._head()}${said}<div class="tk-text"></div><div class="tk-opts"></div></div>`, 'dialogue talk');
  }

  _showOptions() {
    if (this.phase === 'options') return;
    this.phase = 'options';
    const opts = this.node.options || [];
    const asked = (this.npc._asked ||= new Set());
    const box = this.el.body.querySelector('.tk-opts');
    if (!box) return;
    if (!opts.length) {
      this.node.options = [{ label: 'Encerrar', say: '', tone: 'leave', run: () => null }];
      this.phase = 'npc';
      return this._showOptions();
    }
    box.className = `tk-opts${opts.length > 5 ? ' many' : ''}`;
    box.innerHTML = opts
      .map((o, i) => {
        const t = toneOf(o);
        return `<button class="tk-opt ${t}${asked.has(o.label) && t !== 'leave' && !o.label.endsWith('…') ? ' asked' : ''}" data-opt="${i}" style="--i:${i}">${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}<em>${ICON[t]}</em><span>${esc(o.label)}</span></button>`;
      })
      .join('');
  }

  /** Espaço / E / clique no painel. */
  _continue() {
    if (this.kind !== 'dialogue') return;
    if (this.logOpen) return this._toggleLog();
    if (this.phase === 'npc') return this._reveal();
    if (this.phase === 'me') return this._runChosen();
  }

  /** Setas do teclado / direcional do controle: anda entre as respostas. */
  _focusOption(dir) {
    if (this.phase !== 'options') return;
    const list = [...this.el.body.querySelectorAll('.tk-opt')];
    const i = list.indexOf(document.activeElement);
    const el = list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length];
    el?.focus();
    el?.classList.add('on');
    if (i >= 0 && list[i] !== el) list[i].classList.remove('on');
    el?.scrollIntoView({ block: 'nearest' });
  }

  /** Botão A do controle: avança o texto; nas respostas, escolhe a marcada. */
  confirmTalk() {
    if (this.logOpen || this.phase !== 'options') return this._continue();
    const el = document.activeElement?.closest?.('.tk-opt');
    if (el) this._choose(+el.dataset.opt);
    else this._focusOption(1);
  }

  /** Número digitado ou clique numa resposta. */
  _choose(i) {
    if (this.phase === 'npc') this._reveal();
    else if (this.phase === 'me') return this._runChosen();
    const opt = this.node?.options?.[i];
    if (!opt) return;
    const g = this.game;
    g.audio.uiClick();
    this.npc._asked.add(opt.label);
    this.chosen = opt;
    this.said = opt.say ?? clean(opt.label);
    if (!this.said || SILENT.test(opt.label)) return this._runChosen();
    this.log.push({ who: g.party.controlled.name, text: this.said, me: true });
    g.voice.stop(this.npc.name);
    const v = g.voice.say({ name: g.party.controlled.name, char: g.party.controlled }, this.said, { fill: false });
    this.phase = 'me';
    this.talking = false;
    this.meT = v.real ? v.dur + 0.08 : Math.min(1.1, 0.35 + this.said.length * 0.014);
    this._renderDialogue();
  }

  _runChosen() {
    const opt = this.chosen;
    this.chosen = null;
    if (!opt) return;
    this.game.voice.stop(this.game.party.controlled.name);
    this.phase = 'npc'; // quem abre outra janela a partir daqui não herda o "me"
    const next = opt.run();
    if (next === undefined) return; // outra janela assumiu
    if (next === null) return this.close();
    this._goto(next);
  }

  _toggleLog() {
    this.logOpen = !this.logOpen;
    const box = this.el.body.querySelector('.tk-box');
    box?.querySelector('.tk-log')?.remove();
    if (!this.logOpen || !box) return;
    const el = document.createElement('div');
    el.className = 'tk-log';
    el.innerHTML = this.log.map((l) => `<p class="${l.me ? 'me' : ''}"><b>${esc(l.who)}</b> ${paint(l.text)}</p>`).join('');
    box.prepend(el);
    el.scrollTop = el.scrollHeight;
  }

  /** Chamado por UI.close(): a conversa acabou (ou outra janela tomou o lugar e fechou). */
  _endTalk() {
    if (!this.talkCam?.npc) return;
    const n = this.talkCam.npc;
    this.game.voice.stop(n.name);
    this.talkCam.stop();
    this.talking = false;
    this.logOpen = false;
    this.game.audio.duckTo?.(1, 0, 0.6);
    document.body.classList.remove('talking');
    const bye = n.byeLine?.();
    if (bye) this.game.voice.say(n, bye, { pos: n.pos && { x: n.pos.x, y: 1.5, z: n.pos.z }, fill: false });
  }
}

export { spokenPart };
