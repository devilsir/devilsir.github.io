// =============================================================================
// game/cutscene/voices.js — Vozes faladas da introdução.
//   Arquivos em sounds/voices/intro/ (gerados por tools/voices/gen_intro_voices.py
//   com Kokoro + Piper, vozes abertas pt-BR). index.json: hash → {file, dur}.
//   O hash é FNV-1a de "quem|texto": mudou a fala sem gerar de novo → fica só a
//   legenda (sem erro).
//   Toca direto no master (não é abafado pelo diretor de som), com filtro de
//   "microfone da filmadora" nas falas do corredor; pausa/retoma do ponto exato.
// =============================================================================

import { MouthMeter } from '../../engine/audio/mouth.js';
import { takeTurn, clearTurn } from '../voice/turn.js';

const BASE = 'sounds/voices/intro/';

/** FNV-1a 32 bits (igual ao gerador em Python). */
export function voiceKey(who, text) {
  let h = 0x811c9dc5;
  const s = `${who}|${text}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

let shared = null;

/** Índice das vozes (texto → arquivo e duração), pedido uma vez e bem antes da cena. */
let index = null;
const indexReady = (typeof fetch === 'undefined' ? Promise.resolve({}) : fetch(`${BASE}index.json`).then((r) => (r.ok ? r.json() : {})))
  .catch(() => ({}))
  .then((j) => (index = j));

/** Duração da voz desta fala (s), ou 0 — vale mesmo antes de os áudios carregarem. */
export const voiceDuration = (who, text) => index?.[voiceKey(who, text)]?.dur || 0;

export class IntroVoices {
  /** Uma instância por jogo (os áudios decodificados ficam guardados). */
  static get(audio) {
    if (!shared || shared.audio !== audio) shared = new IntroVoices(audio);
    shared.load();
    return shared;
  }

  constructor(audio) {
    this.audio = audio;
    this.index = null;
    this.buffers = new Map();
    this.cur = null;
    this.live = new Set(); // vozes tocando agora (a que sai ainda soa enquanto some)
    this.loading = null;
  }

  /** Carrega o índice e decodifica todas as falas em segundo plano. */
  load() {
    const a = this.audio;
    if (this.loading || !a?.ctx) return this.loading;
    this.loading = indexReady
      .then((index) => {
        this.index = index;
        return Promise.all(
          Object.entries(index).map(([key, v]) =>
            fetch(BASE + v.file)
              .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(v.file))))
              .then((buf) => a.ctx.decodeAudioData(buf))
              .then((ab) => this.buffers.set(key, ab))
              .catch(() => {})
          )
        );
      })
      .catch(() => {});
    return this.loading;
  }

  /** Formato da boca de `who` agora: { amp, open, wide, round }; null se não há voz tocando. */
  mouth(who) {
    for (const c of this.live) if (c.who === who) return c.meter.read();
    return null;
  }

  /**
   * Toca a fala. Uma por vez: quem ainda falava se cala com um fade curto (voice/turn.js).
   * @param {object} o  { cam: true = som pelo microfone da filmadora, offset (s), gain,

   *                      pos: {x,y,z} = vem de um lugar do nível, rate = velocidade/tom,
   *                      wet: 0..1 = eco }  (pos/rate/wet: game/echo.js, party/camp.js)
   * @returns {number} duração (0 se não houver voz)
   */
  play(who, text, o = {}) {
    const a = this.audio;
    if (!a?.ready) return 0;
    const key = voiceKey(who, text);
    const buf = this.buffers.get(key);
    if (!buf) return 0;
    const offset = Math.max(0, o.offset || 0);
    if (offset >= buf.duration - 0.05) return 0;
    const ctx = a.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const rate = o.rate || 1;
    src.playbackRate.value = rate;
    const out = o.pos ? a.createEmitter(o.pos.x, o.pos.y ?? 1.5, o.pos.z, 3.2, 1, a.voiceRoom) : a.voiceDry;
    const g = ctx.createGain();
    const peak = o.gain ?? 1.15;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(peak, ctx.currentTime + (offset > 0 ? 0.08 : 0.015));
    let node = src;
    if (o.cam) {
      // microfone embutido da filmadora VHS: faixa estreita e um pouco de sala
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 320;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3600;
      const pk = ctx.createBiquadFilter();
      pk.type = 'peaking';
      pk.frequency.value = 1500;
      pk.gain.value = 4;
      node.connect(hp).connect(lp).connect(pk);
      node = pk;
      if (a.reverb) {
        const send = ctx.createGain();
        send.gain.value = 0.35;
        node.connect(send).connect(a.voiceWet);
      }
    }
    node.connect(g).connect(out);
    if (o.wet && a.reverb) {
      const send = ctx.createGain();
      send.gain.value = o.wet * 0.5;
      g.connect(send).connect(a.voiceWet);
    }
    const meter = new MouthMeter(ctx, src);
    src.start(ctx.currentTime, offset);
    const cur = { who, text, src, g, o, meter, startAt: ctx.currentTime - offset, dur: buf.duration / rate };
    this.cur = cur;
    this.live.add(cur);
    this.endAt = cur.startAt + cur.dur;
    takeTurn(a, () => this._fade(cur, 0.1), cur.dur - offset / rate);
    src.onended = () => {
      g.disconnect();
      if (o.pos) out.disconnect();
      this.live.delete(cur);
      if (this.cur === cur) this.cur = null;
    };
    return cur.dur;
  }

  /** Segundos que ainda faltam da fala atual. */
  remaining() {
    const c = this.cur;
    if (!c || !this.audio?.ctx) return 0;
    return Math.max(0, c.startAt + c.dur - this.audio.ctx.currentTime);
  }

  /** Ainda falando (ou a menos de `gap` s do fim da última fala)? */
  busy(gap = 0) {
    return !!this.audio?.ctx && this.audio.ctx.currentTime < (this.endAt || 0) + gap;
  }

  /** Cala uma fala só. */
  _fade(c, fade) {
    if (!this.live.delete(c)) return;
    if (this.cur === c) this.cur = null;
    const n = this.audio.ctx.currentTime;
    c.g.gain.cancelScheduledValues(n);
    c.g.gain.setValueAtTime(c.g.gain.value, n);
    c.g.gain.linearRampToValueAtTime(0.0001, n + fade);
    try {
      c.src.stop(n + fade + 0.02);
    } catch (e) {
      /* já parou */
    }
  }

  stop(fade = 0.12) {
    if (!this.live.size) return;
    this.endAt = Math.min(this.endAt || 0, this.audio.ctx.currentTime);
    for (const c of [...this.live]) this._fade(c, fade);
    clearTurn(this.audio);
  }
  /** Pausa (guarda o ponto) — o contexto de áudio continua rodando. */
  pause() {
    const c = this.cur;
    if (!c) return;
    this.paused = { who: c.who, text: c.text, o: c.o, offset: this.audio.ctx.currentTime - c.startAt };
    this.stop(0.05);
  }

  resume() {
    const p = this.paused;
    this.paused = null;
    if (p) this.play(p.who, p.text, { ...p.o, offset: p.offset });
  }
}
