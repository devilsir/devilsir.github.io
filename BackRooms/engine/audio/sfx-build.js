// =============================================================================
// engine/audio/sfx-build.js — sons da construção e defesas: montar, quebrar, pancadas, tiros, lança-chamas
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================


export class AudioBuildSfx {
  /** Marteladas / encaixe de peça construída. */
  build(pos, metal = false) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2.5);
    for (let i = 0; i < 3; i++) {
      this._noiseHit(out, t + i * 0.11, { type: 'bandpass', freq: metal ? 2400 : 900, q: 2, peak: 0.6, attack: 0.002, release: 0.08 });
      this._tone(out, t + i * 0.11, { freq: metal ? 700 : 160, to: metal ? 650 : 90, peak: 0.25, attack: 0.002, release: metal ? 0.3 : 0.1 });
    }
  }
  /** Peça quebrando. */
  breakPiece(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 3);
    this._noiseHit(out, t, { type: 'lowpass', freq: 900, peak: 1, attack: 0.002, release: 0.5, buffer: this.brown });
    for (let i = 0; i < 6; i++) this._noiseHit(out, t + Math.random() * 0.4, { freq: 1500 + Math.random() * 2000, q: 2, peak: 0.25, attack: 0.002, release: 0.06 });
  }
  /** Pancada de entidade numa estrutura. */
  bash(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 3);
    this._tone(out, t, { freq: 90, to: 40, peak: 0.8, attack: 0.002, release: 0.25 });
    this._noiseHit(out, t, { type: 'lowpass', freq: 700, peak: 0.6, attack: 0.002, release: 0.2, buffer: this.brown });
  }
  /** Disparo da metralhadora automática. */
  gunshot(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 4);
    this._noiseHit(out, t, { type: 'highpass', freq: 900, peak: 0.7, attack: 0.001, release: 0.07 });
    this._tone(out, t, { freq: 140, to: 50, peak: 0.5, attack: 0.001, release: 0.09 });
  }
  /** Rajada do lança-chamas. */
  flame(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 3);
    this._noiseHit(out, t, { type: 'lowpass', freq: 600, peak: 0.7, attack: 0.05, release: 0.45, buffer: this.brown });
    this._noiseHit(out, t, { freq: 1800, q: 0.6, peak: 0.25, attack: 0.05, release: 0.4 });
  }
}
