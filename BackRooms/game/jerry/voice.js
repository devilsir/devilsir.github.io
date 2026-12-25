// =============================================================================
// game/jerry/voice.js — Vozes faladas do Jerry, dos Seguidores e dos amigos
// quando o assunto é Jerry.
//   Arquivos em sounds/voices/jerry/ (gerados por tools/voices/gen_jerry_voices.py,
//   mesmas vozes abertas da introdução). index.json: hash → {file, dur}; o hash
//   é o mesmo da introdução (voiceKey "quem|texto"). Fala sem arquivo = só a
//   legenda, sem erro.
//   Quem fala: 'jerry', 'seguidor_m', 'seguidor_f' ou o id de um amigo ('bia'…).
//   Toca posicional (sai da boca de quem fala) quando recebe uma posição.
// =============================================================================
import { voiceKey } from '../cutscene/voices.js';
import { MouthMeter } from '../../engine/audio/mouth.js';
import { takeTurn } from '../voice/turn.js';

const BASE = new URL('../../sounds/voices/jerry/', import.meta.url);

let shared = null;

export class JerryVoices {
  /** Uma instância por jogo (os áudios decodificados ficam guardados). */
  static get(audio) {
    if (!shared || shared.audio !== audio) shared = new JerryVoices(audio);
    shared.load();
    return shared;
  }

  constructor(audio) {
    this.audio = audio;
    this.index = null;
    this.buffers = new Map();
    this.pending = new Map();
    this.loading = null;
    this.cur = new Map(); // quem → fala tocando (uma por voz)
  }

  load() {
    this.loading ??= fetch(new URL('index.json', BASE))
      .then((r) => (r.ok ? r.json() : {}))
      .then((index) => (this.index = index))
      .catch(() => (this.index = {}));
    return this.loading;
  }

  _buffer(key, entry) {
    if (!this.buffers.has(key)) {
      const buffer = fetch(new URL(entry.file, BASE))
        .then((response) => {
          if (!response.ok) throw new Error(entry.file);
          return response.arrayBuffer();
        })
        .then((bytes) => this.audio.ctx.decodeAudioData(bytes))
        .catch(() => {
          this.buffers.delete(key);
          return null;
        });
      this.buffers.set(key, buffer);
    }
    return this.buffers.get(key);
  }

  /**
   * Toca a fala. pos = {x, y?, z} (posicional) ou nada (direto no ouvido).
   * @returns {number} duração em s (0 = sem voz para esta fala)
   */
  play(who, text, pos = null, gain = 1.2, playback = null) {
    const a = this.audio;
    if (!a?.ready || !text) return 0;
    const key = voiceKey(who, text);
    if (this.index && !this.index[key]) return 0;
    const dur = this.index?.[key]?.dur || Math.max(1.5, text.length / 16);
    const started = takeTurn(a, () => this.stop(who), dur + 1);
    this.stop(who);
    const request = {};
    this.pending.set(who, request);
    this.load().then(async (index) => {
      const entry = index[key];
      try {
        if (!entry || this.pending.get(who) !== request) return;
        const buf = await this._buffer(key, entry);
        if (buf && this.pending.get(who) === request) {
          this._start(who, buf, pos, gain, playback);
          started(buf.duration);
        }
      } finally {
        if (this.pending.get(who) === request) this.pending.delete(who);
      }
    });
    return dur;
  }

  _start(who, buf, pos, gain, playback) {
    const a = this.audio;
    const ctx = a.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.02);
    const out = pos ? a.createEmitter(pos.x, pos.y ?? 1.4, pos.z, 2.8, .85, a.voiceRoom) : null;
    src.connect(g);
    g.connect(out || a.voiceDry);
    // Uma pequena via direta preserva a fala próxima quando a mixagem reduz os efeitos.
    const clarity = out && who === 'jerry' ? ctx.createGain() : null;
    if (clarity) {
      clarity.gain.value = .18;
      g.connect(clarity).connect(a.voiceDry);
    }
    const meter = new MouthMeter(ctx, src);
    src.start();
    const cur = { src, g, out, meter, endAt: ctx.currentTime + buf.duration };
    this.cur.set(who, cur);
    playback?.start?.();
    src.onended = () => {
      g.disconnect();
      out?.disconnect();
      clarity?.disconnect();
      if (this.cur.get(who) === cur) this.cur.delete(who);
      playback?.end?.();
    };
  }

  /** Formato da boca de `who` agora (engine/audio/mouth.js), ou null se está calado. */
  mouth(who) {
    return this.cur.get(who)?.meter.read() ?? null;
  }

  speaking(who) {
    const voice = this.cur.get(who);
    return !!voice && this.audio.ctx.state === 'running' && this.audio.ctx.currentTime < voice.endAt;
  }

  stop(who, fade = 0.08) {
    this.pending.delete(who);
    const c = this.cur.get(who);
    if (!c) return;
    this.cur.delete(who);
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
}

/** Voz de Seguidor pelo nome (Irmã/Mãe/nome terminado em "a" = voz feminina). */
export function followerVoice(name = '') {
  const first = name.trim().split(/\s+/)[0] || '';
  return /^(Irmã|Mãe|Madre|Devota|Neófita)$/i.test(first) || /a$/i.test(first) ? 'seguidor_f' : 'seguidor_m';
}

/** Atalho: toca a fala com a voz de `who` (0 se não houver voz). */
export function speak(g, who, text, pos) {
  return JerryVoices.get(g.audio).play(who, text, pos);
}
