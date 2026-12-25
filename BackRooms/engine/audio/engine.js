// =============================================================================
// engine/audio/engine.js — Núcleo do áudio (Web Audio API): contexto, mixagem,
// reverb, utilitários de síntese. Sons por assunto ficam nos mixins
// (beds, spatial, ambience, sfx-*.js); os gravados (CC0) em samples.js e a
// troca sintetizado → gravado em sampled.js.
// - Ambientes por bioma compostos de "camadas" (ruído filtrado, tons, gotas,
//   impactos, chuva, gerador, murmúrio de rádio, jazz, música de festa, sirene)
//   com crossfade ao trocar de sala.
// - Reverb por convolução com impulso gerado (curto no carpete, longo nas Poolrooms).
// - Passos por tipo de superfície, efeitos pontuais e sons posicionais (HRTF).
// =============================================================================

import { applyMixins } from './../mixin.js';
import { AudioBeds } from './beds.js';
import { AudioSpatial } from './spatial.js';
import { AudioAmbience } from './ambience.js';
import { AudioWorldSfx } from './sfx-world.js';
import { AudioCreatureSfx } from './sfx-creatures.js';
import { AudioUiSfx } from './sfx-ui.js';
import { AudioBuildSfx } from './sfx-build.js';
import { AudioLiftSfx } from './sfx-lifts.js';
import { AudioSamples } from './samples.js';
import { installSampleOverrides } from './sampled.js';
import { AudioHorrorSfx } from './sfx-horror.js';
import { AudioDirector } from './director.js';
import { AudioBestiary } from './sfx-bestiary.js';
export const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

/** Perfis de passo por superfície. */
export const FOOT = {
  carpet: { lp: [560, 820], body: 1, thump: 0.55, squish: 0.18 },
  concrete: { lp: [1500, 2300], body: 0.8, thump: 0.35, click: 0.32 },
  metal: { lp: [1900, 2700], body: 0.7, thump: 0.3, ring: 0.22 },
  water: { lp: [900, 1300], body: 0.5, thump: 0.15, splash: 0.65 },
  wood: { lp: [650, 950], body: 0.9, thump: 0.75, creak: 0.06 },
  tile: { lp: [2300, 3300], body: 0.7, thump: 0.25, click: 0.5 },
  asphalt: { lp: [1100, 1600], body: 0.85, thump: 0.4, click: 0.15, splash: 0.12 },
  balls: { lp: [1500, 2100], body: 0.45, thump: 0.08, click: 0.55, squish: 0.4 }, // piscina de bolinhas
};

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ready = false;
    this._heartTimer = 0;
    this._heartRate = 0;
    this.layers = [];
    this.ambienceGain = null;
    this.impulses = new Map();
  }

  /** Deve ser chamado num gesto do usuário. */
  init() {
    if (this.ctx) {
      this.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.25;
    this.master.connect(comp).connect(ctx.destination);
    this.comp = comp;

    this.reverb = ctx.createConvolver();
    this.reverbWet = ctx.createGain();
    this.reverbWet.gain.value = 0.3;
    this.reverb.connect(this.reverbWet).connect(this.master);

    this.sfx = ctx.createGain();
    this.sfx.connect(this.master);
    this.sfx.connect(this.reverb);

    // vozes gravadas: direto no ouvido, de um lugar do nível (com o eco da sala) e só eco
    this.voiceDry = ctx.createGain();
    this.voiceDry.connect(this.master);
    this.voiceRoom = ctx.createGain();
    this.voiceRoom.connect(this.master);
    this.voiceRoom.connect(this.reverb);
    this.voiceWet = ctx.createGain();
    this.voiceWet.connect(this.reverb);

    this.amb = ctx.createGain(); // barramento de ambiente
    this.amb.connect(this.master);
    const ambSend = ctx.createGain();
    ambSend.gain.value = 0.35;
    this.amb.connect(ambSend).connect(this.reverb);

    this.noise = this._makeNoise(2, 'white');
    this.brown = this._makeNoise(4, 'brown');

    this._buildHum();
    this._buildDrone();
    this._buildStatic();
    this.setReverb({ seconds: 1.4, decay: 3.2, wet: 0.3 });
    this.ready = true;
    this._initDirector();
    this.setVolumes(this.vol);
    this.loadSamples();
  }

  /** Volumes das Opções (0..1). Guardados até o áudio existir. */
  setVolumes(vol) {
    this.vol = vol || { master: 1, ambience: 1, effects: 1, voices: 1 };
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.setMuted(this.muted);
    this.sfx.gain.setTargetAtTime(this.vol.effects, t, 0.05);
    for (const b of [this.voiceDry, this.voiceRoom, this.voiceWet]) b.gain.setTargetAtTime(this.vol.voices ?? 1, t, 0.05);
    this.ambVol.gain.setTargetAtTime(this.vol.ambience, t, 0.05); // ambiente + trilha + zumbido
    this.ambSend.gain.setTargetAtTime(0.35 * this.vol.ambience, t, 0.05);
  }

  resume() {
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }
  setMuted(muted) {
    this.muted = !!muted;
    if (!this.ready) return;
    this.master.gain.setTargetAtTime(muted ? 0.0001 : Math.max(0.0001, 0.9 * (this.vol?.master ?? 1)), this.ctx.currentTime, 0.08);
  }
  get now() {
    return this.ctx.currentTime;
  }

  // ---------------------------------------------------------------------------
  // Buffers e utilitários
  // ---------------------------------------------------------------------------
  _makeNoise(seconds, type) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'brown') {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else d[i] = w;
    }
    return buf;
  }

  _makeImpulse(seconds, decay) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < 40 ? i / 40 : 1);
      let y = 0;
      for (let i = 0; i < len; i++) {
        y += (d[i] - y) * 0.35;
        d[i] = y;
      }
    }
    return buf;
  }

  /** Troca o reverb (ex.: Poolrooms = cauda longa). */
  setReverb({ seconds = 1.4, decay = 3, wet = 0.3 } = {}) {
    if (!this.ctx) return;
    const key = `${seconds}:${decay}`;
    if (!this.impulses.has(key)) this.impulses.set(key, this._makeImpulse(seconds, decay));
    this.reverb.buffer = this.impulses.get(key);
    this.reverbWet.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.3);
  }

  _src(loop = false, buffer = this.noise) {
    const s = this.ctx.createBufferSource();
    s.buffer = buffer;
    s.loop = loop;
    return s;
  }
  _filter(type, freq, q = 1) {
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }
  _gain(v = 1) {
    const g = this.ctx.createGain();
    g.gain.value = v;
    return g;
  }
  _env(g, t, peak, attack, release) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  }
  /** Rajada de ruído filtrado. */
  _noiseHit(out, t, { type = 'bandpass', freq = 1000, q = 1, peak = 0.3, attack = 0.005, release = 0.1, buffer } = {}) {
    const s = this._src(true, buffer || this.noise);
    const f = this._filter(type, freq, q);
    const g = this._gain(0);
    this._env(g, t, peak, attack, release);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 1.5, attack + release + 0.05);
    return f;
  }
  /** Nota de oscilador com envelope. */
  _tone(out, t, { type = 'sine', freq = 440, to, peak = 0.2, attack = 0.005, release = 0.2, detuneNode } = {}) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + attack + release);
    if (detuneNode) detuneNode.connect(o.detune);
    const g = this._gain(0);
    this._env(g, t, peak, attack, release);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + attack + release + 0.05);
    return o;
  }
  _distortionCurve(amount) {
    const n = 1024;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x));
    }
    return curve;
  }

  update(dt) {
    if (!this.ready) return;
    if (this._heartRate > 0) {
      this._heartTimer -= dt;
      if (this._heartTimer <= 0) {
        this._heartTimer = 60 / this._heartRate;
        this._heartbeat();
      }
    }
    for (const l of this.layers) l.update?.(dt);
  }

}

applyMixins(AudioEngine, AudioBeds, AudioSpatial, AudioAmbience, AudioWorldSfx, AudioCreatureSfx, AudioUiSfx, AudioBuildSfx, AudioLiftSfx, AudioSamples, AudioHorrorSfx, AudioDirector, AudioBestiary);
installSampleOverrides(AudioEngine);
