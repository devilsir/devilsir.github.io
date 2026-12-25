// =============================================================================
// engine/audio/sfx-ui.js — sons de interface e itens: pegar, beber, comer, clique, negar, teclado, descanso, detector, lembrança
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================


export class AudioUiSfx {
  pickup() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._noiseHit(this.sfx, t, { freq: 3000, q: 1, peak: 0.15, release: 0.08 });
    this._tone(this.sfx, t + 0.03, { freq: 660, peak: 0.12, release: 0.12 });
    this._tone(this.sfx, t + 0.1, { freq: 990, peak: 0.1, release: 0.18 });
  }
  drink() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      this._tone(this.sfx, t + i * 0.28, { freq: 180, to: 320, peak: 0.25, attack: 0.02, release: 0.12 });
      this._noiseHit(this.sfx, t + i * 0.28, { freq: 600, q: 3, peak: 0.15, release: 0.15 });
    }
  }
  eat() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) this._noiseHit(this.sfx, t + i * 0.18 + Math.random() * 0.05, { freq: 2500, q: 0.8, peak: 0.25, release: 0.07 });
  }
  uiClick() {
    if (!this.ready) return;
    this._noiseHit(this.sfx, this.ctx.currentTime, { freq: 3500, q: 3, peak: 0.12, attack: 0.001, release: 0.02 });
  }
  deny() {
    if (!this.ready) return;
    this._tone(this.sfx, this.ctx.currentTime, { type: 'square', freq: 120, peak: 0.12, release: 0.22 });
  }
  keypad(ok = null) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    if (ok === null) this._tone(this.sfx, t, { freq: 1100 + Math.random() * 300, peak: 0.12, release: 0.08 });
    else if (ok) [880, 1320].forEach((f, i) => this._tone(this.sfx, t + i * 0.1, { freq: f, peak: 0.15, release: 0.12 }));
    else this.deny();
  }
  rest() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    [220, 277.18, 329.63].forEach((f) => this._tone(this.sfx, t, { freq: f, peak: 0.05, attack: 0.8, release: 2.5 }));
  }

  /** Ping do detector de instabilidade (mais agudo e frequente quando perto). */
  detectorPing(strength) {
    if (!this.ready) return;
    this._tone(this.sfx, this.ctx.currentTime, { freq: 600 + strength * 900, peak: 0.05 + strength * 0.08, release: 0.07 });
  }
  /** "Lembrança": acorde distorcido que se recompõe. */
  remember() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    [196, 233.08, 293.66, 349.23].forEach((f, i) => this._tone(this.master, t + i * 0.15, { type: 'triangle', freq: f * 0.94, to: f, peak: 0.07, attack: 0.6, release: 2.6 }));
    this._noiseHit(this.master, t, { type: 'highpass', freq: 1500, peak: 0.2, attack: 0.3, release: 1.5 });
  }

  /** Giz na parede (ou a mão apagando). */
  chalk(erase = false) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < (erase ? 2 : 3); i++) this._noiseHit(this.sfx, t + i * 0.13, { freq: erase ? 900 : 4200 + Math.random() * 900, q: erase ? 0.7 : 4, peak: erase ? 0.12 : 0.2, attack: 0.02, release: 0.1 });
  }

  /** Conquista: três notas curtas, como o fim de uma gravação de secretária. */
  award() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => this._tone(this.sfx, t + i * 0.11, { type: 'triangle', freq: f, peak: 0.09, attack: 0.01, release: 0.4 }));
  }

  escape() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    [220, 277.18, 329.63, 440, 554.37].forEach((f, i) => this._tone(this.sfx, t, { type: i % 2 ? 'triangle' : 'sine', freq: f, peak: 0.1, attack: 1.2, release: 3.8 }));
  }
}
