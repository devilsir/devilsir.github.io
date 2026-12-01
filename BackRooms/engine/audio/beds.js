// =============================================================================
// engine/audio/beds.js — camadas contínuas: zumbido das lâmpadas, drone de tensão, estática da câmera, batimento
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================


export class AudioBeds {
  // ---------------------------------------------------------------------------
  // Camadas contínuas globais: zumbido, drone de tensão, estática
  // ---------------------------------------------------------------------------
  _buildHum() {
    const ctx = this.ctx;
    this.humGain = this._gain(0);
    const lp = this._filter('lowpass', 1400, 0.5);
    lp.connect(this.humGain).connect(this.master);
    this.humOsc = [];
    const mk = (type, f, g) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const gn = this._gain(g);
      o.connect(gn).connect(lp);
      o.start();
      this.humOsc.push({ o, g: gn });
      return gn;
    };
    const g60 = mk('sine', 60, 0.55);
    mk('sawtooth', 120, 0.16);
    mk('square', 180.4, 0.025);
    const buzz = this._src(true);
    const bp = this._filter('bandpass', 3200, 9);
    this.humBuzz = this._gain(0.05);
    buzz.connect(bp).connect(this.humBuzz).connect(this.humGain);
    buzz.start();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.37;
    const lg = this._gain(0.12);
    lfo.connect(lg).connect(g60.gain);
    lfo.start();
    this.humMax = 0.11;
  }
  /** Ajusta o timbre do zumbido para o bioma (60 Hz fluorescente, 50 Hz transformador…). */
  setHumProfile({ freq = 60, saw = 0.16, buzz = 0.05, gain = 0.11 } = {}) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.humOsc[0].o.frequency.setTargetAtTime(freq, t, 0.2);
    this.humOsc[1].o.frequency.setTargetAtTime(freq * 2, t, 0.2);
    this.humOsc[1].g.gain.setTargetAtTime(saw, t, 0.2);
    this.humOsc[2].o.frequency.setTargetAtTime(freq * 3 + 0.4, t, 0.2);
    this.humBuzz.gain.setTargetAtTime(buzz, t, 0.2);
    this.humMax = gain;
  }
  setHum(level) {
    if (!this.ready) return;
    this.humGain.gain.setTargetAtTime(level * this.humMax, this.ctx.currentTime, 0.05);
  }

  _buildDrone() {
    const ctx = this.ctx;
    this.droneGain = this._gain(0);
    const lp = this._filter('lowpass', 160, 4);
    lp.connect(this.droneGain).connect(this.master);
    [36.7, 37.3, 27.5, 55.2].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = ['sawtooth', 'sawtooth', 'sine', 'triangle'][i];
      o.frequency.value = f;
      o.connect(this._gain(i === 2 ? 0.7 : 0.3)).connect(lp);
      o.start();
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    lfo.connect(this._gain(70)).connect(lp.frequency);
    lfo.start();
  }
  setDrone(level) {
    if (!this.ready) return;
    this.droneGain.gain.setTargetAtTime(level * 0.55, this.ctx.currentTime, 0.3);
  }

  _buildStatic() {
    this.staticGain = this._gain(0);
    const src = this._src(true);
    const hp = this._filter('highpass', 1100);
    const crush = this.ctx.createWaveShaper();
    crush.curve = this._distortionCurve(30);
    src.connect(hp).connect(crush).connect(this.staticGain).connect(this.master);
    this.tapeGain = this._gain(0);
    src.connect(this._filter('bandpass', 6000, 0.6)).connect(this.tapeGain).connect(this.master);
    src.start();
  }
  setStatic(level, vhs) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.staticGain.gain.setTargetAtTime(level * 0.16 * (0.6 + Math.random() * 0.4), t, 0.03);
    this.tapeGain.gain.setTargetAtTime(vhs ? 0.012 : 0, t, 0.2);
  }
  setHeartRate(bpm) {
    this._heartRate = bpm;
  }
}
