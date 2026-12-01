// =============================================================================
// engine/audio/sfx-creatures.js — sons de entidades e medo: sussurros, passos fantasmas, vozes, susto, respiração, coração, arrasto, assobio
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================
import { FOOT, midi } from './engine.js';

export class AudioCreatureSfx {
  /** Sussurros que passam de um lado para o outro (sanidade baixa). */
  whisper(intensity = 1) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const pan = this.ctx.createStereoPanner();
    pan.pan.setValueAtTime(Math.random() < 0.5 ? -1 : 1, t);
    pan.pan.linearRampToValueAtTime(Math.random() * 2 - 1, t + 1.5);
    pan.connect(this.sfx);
    const s = this._src(true);
    const bp = this._filter('bandpass', 800, 7);
    const g = this._gain(0);
    s.connect(bp).connect(g).connect(pan);
    s.start(t, 0, 1.8);
    for (let i = 0; i < 9; i++) {
      const w = t + i * 0.17;
      bp.frequency.setValueAtTime(600 + Math.random() * 1600, w);
      g.gain.setValueAtTime(0.12 * intensity * Math.random(), w);
    }
    g.gain.setValueAtTime(0, t + 1.6);
  }
  /** Passos fantasmas posicionais. */
  phantomSteps(pos, surface = 'carpet') {
    if (!this.ready) return;
    const out = this._out(pos, 2.5);
    const p = FOOT[surface] || FOOT.carpet;
    const t0 = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * 0.5 + Math.random() * 0.06;
      this._noiseHit(out, t, { type: 'lowpass', freq: p.lp[0], peak: 0.5, attack: 0.01, release: 0.18 });
      this._tone(out, t, { freq: 80, to: 40, peak: 0.4, release: 0.1 });
    }
  }
  entityVoice(emitter, aggressive = false) {
    if (!this.ready || !emitter) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const dur = aggressive ? 1.1 : 1.6 + Math.random() * 1.2;
    const s = this._src(true);
    const bp = this._filter('bandpass', 400 + Math.random() * 300, 7);
    bp.frequency.linearRampToValueAtTime(900 + Math.random() * 600, t + dur * 0.5);
    bp.frequency.linearRampToValueAtTime(350, t + dur);
    const sg = this._gain(0);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.exponentialRampToValueAtTime(aggressive ? 1.2 : 0.7, t + dur * 0.3);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp).connect(sg).connect(emitter);
    s.start(t, Math.random(), dur + 0.1);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(aggressive ? 90 : 52, t);
    o.frequency.linearRampToValueAtTime(aggressive ? 140 : 46, t + dur);
    const trem = ctx.createOscillator();
    trem.frequency.value = 9 + Math.random() * 8;
    const og = this._gain(0);
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(aggressive ? 0.5 : 0.25, t + 0.2);
    og.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    trem.connect(this._gain(0.25)).connect(og.gain);
    o.connect(this._filter('lowpass', aggressive ? 900 : 380)).connect(og).connect(emitter);
    o.start(t);
    trem.start(t);
    o.stop(t + dur + 0.05);
    trem.stop(t + dur + 0.05);
  }

  jumpscare() {
    if (!this.ready) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const shaper = ctx.createWaveShaper();
    shaper.curve = this._distortionCurve(60);
    const g = this._gain(0);
    this._env(g, t, 0.9, 0.02, 1.8);
    shaper.connect(g).connect(this.master);
    [310, 337, 466, 622, 893].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * 1.4, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 1.6);
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 23 + Math.random() * 20;
      lfo.connect(this._gain(f * 0.08)).connect(o.frequency);
      o.connect(this._gain(0.22)).connect(shaper);
      o.start(t);
      lfo.start(t);
      o.stop(t + 1.9);
      lfo.stop(t + 1.9);
    });
    this._noiseHit(shaper, t, { type: 'highpass', freq: 800, peak: 0.5, attack: 0.01, release: 1.7 });
  }

  breath() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._noiseHit(this.master, t, { freq: 1300, q: 0.9, peak: 0.09, attack: 0.2, release: 0.25 });
    this._noiseHit(this.master, t + 0.5, { freq: 850, q: 0.9, peak: 0.11, attack: 0.25, release: 0.35 });
  }

  _heartbeat() {
    const t = this.ctx.currentTime;
    this._tone(this.master, t, { freq: 62, to: 38, peak: 0.5, attack: 0.015, release: 0.15 });
    this._tone(this.master, t + 0.18, { freq: 62, to: 38, peak: 0.35, attack: 0.015, release: 0.15 });
  }

  // ---------------------------------------------------------------------------
  // Novos sons: furtividade, construção, defesas e água
  // ---------------------------------------------------------------------------
  /** Estátua (O Observado) arrastando-se quando ninguém olha. */
  scrape(emitter) {
    if (!this.ready || !emitter) return;
    const t = this.ctx.currentTime;
    this._noiseHit(emitter, t, { type: 'bandpass', freq: 260 + Math.random() * 120, q: 3, peak: 0.9, attack: 0.04, release: 0.35, buffer: this.brown });
    this._noiseHit(emitter, t + 0.05, { freq: 1800, q: 6, peak: 0.25, attack: 0.02, release: 0.2 });
  }
  /** Capitão Clark assobiando uma cantiga do mar, desafinada. */
  whistle(emitter) {
    if (!this.ready || !emitter) return;
    const t = this.ctx.currentTime;
    const tune = [74, 76, 78, 74, 71, 74, 76, 69];
    tune.forEach((m, i) => this._tone(emitter, t + i * 0.26, { freq: midi(m) * (0.985 + Math.random() * 0.03), to: midi(m) * 0.97, peak: 0.16, attack: 0.03, release: 0.22 }));
  }
  /** Passo pesado de entidade (posicional). Clark: botas encharcadas. */
  entityStep(emitter, running = false, kind = '') {
    if (!this.ready || !emitter) return;
    const t = this.ctx.currentTime + Math.random() * 0.02;
    const k = running ? 1.25 : 1;
    this._noiseHit(emitter, t, { type: 'lowpass', freq: 420, peak: 0.55 * k, attack: 0.006, release: 0.16, buffer: this.brown });
    this._tone(emitter, t, { freq: 72, to: 38, peak: 0.42 * k, release: 0.14 });
    if (kind === 'clark') this._noiseHit(emitter, t + 0.04, { type: 'bandpass', freq: 900 + Math.random() * 300, q: 2.5, peak: 0.16 * k, attack: 0.01, release: 0.12 });
  }
  /** "Toc" seco da perna de pau do Capitão Clark no carpete (posicional). */
  pegStep(emitter) {
    if (!this.ready || !emitter) return;
    const t = this.ctx.currentTime + Math.random() * 0.015;
    this._tone(emitter, t, { type: 'triangle', freq: 330 + Math.random() * 40, to: 210, peak: 0.34, attack: 0.002, release: 0.07 });
    this._noiseHit(emitter, t, { type: 'bandpass', freq: 1700 + Math.random() * 400, q: 5, peak: 0.3, attack: 0.002, release: 0.05 });
    this._noiseHit(emitter, t + 0.005, { type: 'lowpass', freq: 260, peak: 0.25, attack: 0.004, release: 0.09, buffer: this.brown });
  }
}
