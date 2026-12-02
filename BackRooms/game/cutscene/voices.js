// =============================================================================
// game/cutscene/voices.js — Vozes faladas da introdução.
//   Arquivos em sounds/voices/intro/ (gerados por tools/voices/gen_intro_voices.py
//   com Kokoro + Piper, vozes abertas pt-BR). index.json: hash → {file, dur}.
//   O hash é FNV-1a de "quem|texto": mudou a fala sem gerar de novo → fica só a
//   legenda (sem erro).
//   Toca direto no master (não é abafado pelo diretor de som), com filtro de
//   "microfone da filmadora" nas falas do corredor; pausa/retoma do ponto exato.
// =============================================================================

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
    this.loading = null;
  }

  /** Carrega o índice e decodifica todas as falas em segundo plano. */
  load() {
    const a = this.audio;
    if (this.loading || !a?.ctx) return this.loading;
    this.loading = fetch(`${BASE}index.json`)
      .then((r) => (r.ok ? r.json() : {}))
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

  /** Duração da voz desta fala (s) ou 0. */
  duration(who, text) {
    return this.index?.[voiceKey(who, text)]?.dur || 0;
  }

  /**
   * Toca a fala (interrompe a anterior com um fade curto se ainda tocava).
   * @param {object} o  { cam: true = som pelo microfone da filmadora, offset (s), gain }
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
        node.connect(send).connect(a.reverb);
      }
    }
    node.connect(g).connect(a.master);
    src.start(ctx.currentTime, offset);
    this.stop(0.08);
    const cur = { who, text, src, g, o, startAt: ctx.currentTime - offset, dur: buf.duration };
    this.cur = cur;
    this.endAt = cur.startAt + buf.duration;
    src.onended = () => {
      g.disconnect();
      if (this.cur === cur) this.cur = null;
    };
    return buf.duration;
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

  stop(fade = 0.12) {
    const c = this.cur;
    if (!c) return;
    this.cur = null;
    const ctx = this.audio.ctx;
    const n = ctx.currentTime;
    this.endAt = Math.min(this.endAt || 0, n);
    c.g.gain.cancelScheduledValues(n);
    c.g.gain.setValueAtTime(c.g.gain.value, n);
    c.g.gain.linearRampToValueAtTime(0.0001, n + fade);
    try {
      c.src.stop(n + fade + 0.02);
    } catch (e) {
      /* já parou */
    }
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
