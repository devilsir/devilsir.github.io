// =============================================================================
// game/voice/player.js — game.voice: toca as falas gravadas de NPCs e amigos.
//   say(agente, texto, o)  toca se houver gravação; senão um resmungo na voz dele.
//                          → { dur, real }  (real = era a fala de verdade)
//   bark(nome, texto)      para as legendas (UIHud.subtitle): acha quem é pelo nome
//   mouth(agente)          formato da boca agora (engine/audio/mouth.js); null = calado
// Arquivos em sounds/voices/npc/<voz>/<hash>.mp3 (tools/voices/gen_npc_voices.mjs);
// index.json = { voz: { hash: duração } }. Carrega cada fala só quando precisa.
// As falas do Jerry e dos Seguidores são de game/jerry/voice.js.
// =============================================================================
import { voiceKey } from '../cutscene/voices.js';
import { MouthMeter, SHUT } from '../../engine/audio/mouth.js';
import { JerryVoices, followerVoice } from '../jerry/voice.js';
import { CHARACTERS } from '../party/friends.js';
import { FILL } from '../npc/lines.js';
import { voiceOf } from './cast.js';
import { spokenPart } from './parts.js';
import { takeTurn, clearTurn } from './turn.js';

const BASE = new URL('../../sounds/voices/npc/', import.meta.url);
const KEEP = 70; // falas decodificadas guardadas

export class VoiceSystem {
  constructor(game) {
    this.game = game;
    this.index = {};
    this.buffers = new Map();
    this.live = new Map(); // nome → fala tocando
    this.req = 0;
    this.ready = fetch(new URL('index.json', BASE))
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((j) => (this.index = j));
  }

  /** Duração da gravação (s) no tom desta pessoa, ou 0. */
  duration(agent, text) {
    const v = voiceOf(agent);
    if (!v) return 0;
    return (this.index[v.id]?.[voiceKey(v.id, spokenPart(text))] || 0) / v.rate;
  }

  /**
   * @param {object} o  pos {x,y,z} (vem de onde a pessoa está), gain, wet (eco 0..1),
   *                    fill: false = sem gravação, fica calado
   */
  say(agent, text, o = {}) {
    const v = voiceOf(agent);
    const said = spokenPart(text);
    if (!v || !/[\p{L}\p{N}]/u.test(said)) return { dur: 0, real: false };
    const bank = this.index[v.id] || {};
    let key = voiceKey(v.id, said);
    const real = !!bank[key];
    if (!real) {
      if (o.fill === false || agent.faction === 'jerry') return { dur: 0, real }; // Seguidores: game/jerry/voice.js
      const some = FILL.map((t) => voiceKey(v.id, t)).filter((k) => bank[k]);
      if (!some.length) return { dur: 0, real };
      key = some[Math.floor(Math.random() * some.length)];
    }
    const { name } = agent;
    const dur = bank[key] / v.rate / (o.rate || 1);
    // 1 s de folga para o arquivo carregar; _play acerta quando o som começa
    const started = this.game.audio?.ready ? takeTurn(this.game.audio, () => this.stop(name), dur + 1) : null;
    this._play(name, v, key, o, () => started?.(dur));
    return { dur, real };
  }

  async _play(name, v, key, o, started) {
    const a = this.game.audio;
    this.stop(name);
    if (!a?.ready) return;
    const id = ++this.req;
    this.live.set(name, { id, pending: true });
    const buf = await this._buffer(v.id, key);
    if (!buf || this.live.get(name)?.id !== id) return;
    const ctx = a.ctx;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = v.rate * (o.rate || 1);
    const g = ctx.createGain();
    g.gain.value = o.gain ?? (o.pos ? 1.45 : 1.05);
    const out = o.pos ? a.createEmitter(o.pos.x, o.pos.y ?? 1.5, o.pos.z, 2.6, 1, a.voiceRoom) : a.voiceDry;
    src.connect(g).connect(out);
    if (o.wet && a.reverb) {
      const send = ctx.createGain();
      send.gain.value = o.wet * 0.5;
      g.connect(send).connect(a.voiceWet);
    }
    const meter = new MouthMeter(ctx, src);
    src.start();
    started?.();
    const cur = { id, src, g, meter };
    this.live.set(name, cur);
    src.onended = () => {
      g.disconnect();
      if (o.pos) out.disconnect();
      if (this.live.get(name) === cur) this.live.delete(name);
    };
  }

  _buffer(voice, key) {
    const k = `${voice}/${key}`;
    let b = this.buffers.get(k);
    if (b) this.buffers.delete(k); // volta para o fim da fila (usada agora)
    else {
      b = fetch(new URL(`${k}.mp3`, BASE))
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(k))))
        .then((x) => this.game.audio.ctx.decodeAudioData(x))
        .catch(() => (this.buffers.delete(k), null));
      if (this.buffers.size >= KEEP) this.buffers.delete(this.buffers.keys().next().value);
    }
    this.buffers.set(k, b);
    return b;
  }

  /** Adianta o carregamento (as falas do próximo tempo da conversa). */
  preload(agent, text) {
    const v = voiceOf(agent);
    if (!v || !this.game.audio?.ready) return;
    const key = voiceKey(v.id, spokenPart(text));
    if (this.index[v.id]?.[key]) this._buffer(v.id, key);
  }

  /** Quem está com este nome agora: amigo do grupo, você, ou alguém do nível. */
  find(name) {
    const g = this.game;
    const m = g.party?.members.find((o) => o.char.name === name);
    if (m) return m;
    const me = g.party?.controlled;
    if (me?.name === name) return { name, char: me, me: true };
    const n = g.world.current?.npcs.find((o) => o.name === name && !o.dead);
    if (n) return n;
    const c = CHARACTERS.find((o) => o.name === name);
    return c ? { name, char: c } : null;
  }

  bark(name, text) {
    const who = this.find(name);
    if (!who) return 0;
    const pos = who.pos ? { x: who.pos.x, y: 1.5, z: who.pos.z } : null;
    const r = this.say(who, text, { pos });
    if (!r.dur && pos) this.game.audio.mumble?.(pos); // sem voz nenhuma: murmúrio
    return r.dur;
  }

  /** Boca de quem fala: { amp, open, wide, round }. null = calado. */
  mouth(agent) {
    const c = this.live.get(agent.name);
    if (c) return c.meter ? c.meter.read() : SHUT; // ainda carregando: boca fechada até o som sair
    const ui = this.game.ui;
    if (ui?.speaking?.name !== agent.name && ui?.npc !== agent) return null;
    // Seguidores e amigos falando do Jerry: outra coleção de vozes (game/jerry/voice.js)
    const j = JerryVoices.get(this.game.audio);
    return j.mouth(agent.faction === 'jerry' ? followerVoice(agent.name) : agent.char?.id);
  }

  stop(name) {
    const c = this.live.get(name);
    this.live.delete(name);
    if (!c?.src) return;
    const t = this.game.audio.ctx.currentTime;
    c.g.gain.setTargetAtTime(0, t, 0.03);
    try {
      c.src.stop(t + 0.15);
    } catch (e) {
      /* já parou */
    }
  }
  stopAll() {
    for (const n of [...this.live.keys()]) this.stop(n);
    clearTurn(this.game.audio);
  }
}
