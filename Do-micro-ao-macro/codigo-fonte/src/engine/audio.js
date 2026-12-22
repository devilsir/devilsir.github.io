// Procedural Web Audio API cosmic soundtrack & interaction synth
// Morphs smoothly from crystalline quantum harmonics (-18) to warm planetary pads (0..12)
// to vast deep galactic sub-bass drones (+21..+24)

export class CosmicAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.filter = null;
    this.oscLow = null;
    this.oscMid = null;
    this.oscHigh = null;
    this.shimmerGain = null;
    this.enabled = false;
    this.ducked = false; // a trilha abaixa enquanto a voz fala
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0;

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 600;
    this.filter.Q.value = 1.4;

    // Deep cosmic fundamental drone
    this.oscLow = this.ctx.createOscillator();
    this.oscLow.type = 'sine';
    this.oscLow.frequency.value = 55; // A1

    const lowGain = this.ctx.createGain();
    lowGain.gain.value = 0.24;

    // Warm fifth harmonic pad
    this.oscMid = this.ctx.createOscillator();
    this.oscMid.type = 'triangle';
    this.oscMid.frequency.value = 110; // A2

    const midGain = this.ctx.createGain();
    midGain.gain.value = 0.1;

    // Quantum shimmer overtone
    this.oscHigh = this.ctx.createOscillator();
    this.oscHigh.type = 'sine';
    this.oscHigh.frequency.value = 330; // E4

    this.shimmerGain = this.ctx.createGain();
    this.shimmerGain.gain.value = 0.05;

    // Gentle LFO breathing on filter
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(this.filter.frequency);

    this.oscLow.connect(lowGain);
    this.oscMid.connect(midGain);
    this.oscHigh.connect(this.shimmerGain);

    lowGain.connect(this.filter);
    midGain.connect(this.filter);
    this.shimmerGain.connect(this.filter);

    this.filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.oscLow.start();
    this.oscMid.start();
    this.oscHigh.start();
    lfo.start();

    this.initialized = true;
  }

  toggle() {
    if (!this.initialized) this.init();
    if (!this.ctx) return false;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = !this.enabled;
    this._mix();
    return this.enabled;
  }

  setDucked(on) {
    this.ducked = on;
    this._mix();
  }

  _mix() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(!this.enabled ? 0.0 : this.ducked ? 0.19 : 0.45, now, 0.35);
  }

  updateScale(exponent) {
    if (!this.initialized || !this.enabled || !this.ctx) return;
    // Map exponent -18..+26 to 0..1
    const u = Math.max(0, Math.min(1, (exponent + 18) / 44));
    const now = this.ctx.currentTime;

    // Lower fundamental as we go to gigantic cosmic scales
    const baseFreq = 73.42 * (1 - u * 0.45); // D2 down to ~40Hz
    this.oscLow.frequency.setTargetAtTime(baseFreq, now, 0.3);
    this.oscMid.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.3); // Perfect fifth
    this.oscHigh.frequency.setTargetAtTime(baseFreq * (4.0 + (1 - u) * 2.0), now, 0.3);

    // Brighter filter in quantum scales, deeper & warmer in galactic scales
    const cutoff = 320 + (1 - u) * 950;
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.3);
    this.shimmerGain.gain.setTargetAtTime(0.02 + (1 - u) * 0.055, now, 0.3);
  }

  playPulse(accentPitch = 1.0) {
    if (!this.initialized || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * accentPitch, now);
    osc.frequency.exponentialRampToValueAtTime(140 * accentPitch, now + 0.9);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.0);
  }
}
