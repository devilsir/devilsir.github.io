// =============================================================================
// engine/audio/sfx-world.js — efeitos do mundo: passos, lanterna, luzes, portas, noclip, água, elevador, energia, rádio
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================
import { FOOT } from './engine.js';

export class AudioWorldSfx {
  // ---------------------------------------------------------------------------
  // Efeitos pontuais
  // ---------------------------------------------------------------------------
  footstep(surface = 'carpet', running = false, intensity = 1) {
    if (!this.ready) return;
    const p = FOOT[surface] || FOOT.carpet;
    const t = this.ctx.currentTime + 0.005;
    const vol = (running ? 0.62 : 0.4) * intensity * (0.85 + Math.random() * 0.3);
    const lpF = (running ? p.lp[1] : p.lp[0]) * (0.85 + Math.random() * 0.3);
    this._noiseHit(this.sfx, t, { type: 'lowpass', freq: lpF, q: 0.8, peak: vol * p.body, attack: 0.012, release: running ? 0.15 : 0.2 });
    this._tone(this.sfx, t, { freq: 85, to: 42, peak: vol * p.thump, attack: 0.008, release: 0.11 });
    if (p.squish) this._noiseHit(this.sfx, t + 0.03, { freq: 1600 + Math.random() * 900, q: 2.5, peak: vol * p.squish, attack: 0.02, release: 0.14 });
    if (p.click) this._noiseHit(this.sfx, t, { type: 'highpass', freq: 3500, peak: vol * p.click, attack: 0.002, release: 0.03 });
    if (p.ring) for (const f of [740, 1650]) this._tone(this.sfx, t, { freq: f * (0.95 + Math.random() * 0.1), peak: vol * p.ring * 0.5, attack: 0.002, release: 0.35 });
    if (p.splash) {
      this._noiseHit(this.sfx, t + 0.01, { freq: 900 + Math.random() * 600, q: 1.2, peak: vol * p.splash, attack: 0.02, release: 0.3 });
      this._tone(this.sfx, t + 0.05, { freq: 500 + Math.random() * 300, to: 900, peak: vol * p.splash * 0.15, attack: 0.01, release: 0.06 });
    }
    if (p.creak && Math.random() < 0.3) this._hit('creak', this.sfx, vol * 0.5);
  }

  flashlightClick(on) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._noiseHit(this.sfx, t, { freq: on ? 4200 : 3300, q: 4, peak: 0.5, attack: 0.001, release: 0.025 });
    this._noiseHit(this.sfx, t + 0.045, { freq: on ? 2600 : 2100, q: 4, peak: 0.3, attack: 0.001, release: 0.025 });
  }

  /** Talher encostando no prato (jantar da introdução). */
  clink(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 1.2);
    const f = 2300 + Math.random() * 1700;
    [1, 1.52, 2.31].forEach((m, i) => this._tone(out, t, { freq: f * m, peak: 0.03 / (i + 1), attack: 0.001, release: 0.07 + Math.random() * 0.08 }));
    this._noiseHit(out, t, { freq: 5200, q: 2, peak: 0.04, attack: 0.001, release: 0.012 });
  }

  crackle(pos, intensity = 1) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 1.2);
    const s = this._src(true);
    const hp = this._filter('highpass', 1800 + Math.random() * 1500);
    const g = this._gain(0);
    let when = t;
    const bursts = 6 + Math.floor(Math.random() * 10);
    for (let i = 0; i < bursts; i++) {
      when += 0.004 + Math.random() * 0.025;
      g.gain.setValueAtTime(intensity * (0.2 + Math.random() * 0.6), when);
      g.gain.setValueAtTime(0, when + 0.002 + Math.random() * 0.01);
    }
    s.connect(hp).connect(g).connect(out);
    s.start(t, Math.random(), when - t + 0.05);
    this._tone(out, t, { type: 'square', freq: 120, to: 40, peak: intensity * 0.12, attack: 0.001, release: 0.06 });
  }

  /** Bipe (rádios, detector). */
  beep(emitter, freq = 1320, vol = 0.5) {
    if (!this.ready) return;
    const out = emitter || this.sfx;
    const t = this.ctx.currentTime;
    this._tone(out, t, { freq, peak: vol, attack: 0.01, release: 0.09 });
  }

  /** Porta abrindo: rangido + trinco. */
  doorOpen(pos, kind = 'wood') {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    this._noiseHit(out, t, { freq: 2500, q: 5, peak: 0.5, attack: 0.001, release: 0.04 });
    if (kind === 'metal' || kind === 'elevator') {
      this._tone(out, t + 0.05, { type: 'sawtooth', freq: 70, to: 50, peak: 0.25, attack: 0.05, release: 0.6 });
      this._noiseHit(out, t + 0.05, { freq: 900, q: 1, peak: 0.25, attack: 0.1, release: 0.6 });
    } else this._hit('creak', out, 0.8);
  }
  /** Porta trancada: maçaneta chacoalhando contra o trinco. */
  doorRattle(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    for (let i = 0; i < 4; i++) {
      this._noiseHit(out, t + i * 0.09 + Math.random() * 0.02, { freq: 2600 + Math.random() * 900, q: 7, peak: 0.35, attack: 0.001, release: 0.04 });
      this._tone(out, t + i * 0.09, { type: 'square', freq: 180 + Math.random() * 40, peak: 0.05, attack: 0.001, release: 0.05 });
    }
  }
  /** Porta fechando devagar: batida abafada + trinco. */
  doorLatch(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    this._tone(out, t, { freq: 110, to: 60, peak: 0.35, attack: 0.003, release: 0.18 });
    this._noiseHit(out, t + 0.03, { freq: 2400, q: 6, peak: 0.3, attack: 0.001, release: 0.05 });
  }
  doorSlam(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 3);
    this._tone(out, t, { freq: 90, to: 40, peak: 1, attack: 0.003, release: 0.35 });
    this._noiseHit(out, t, { type: 'lowpass', freq: 900, peak: 0.8, attack: 0.002, release: 0.25 });
    this._noiseHit(out, t + 0.05, { freq: 2200, q: 6, peak: 0.15, release: 0.3 });
  }
  knock(pos) {
    if (!this.ready) return;
    this._hit('knock', this._out(pos, 2), 0.7);
  }

  /** Atravessar o noclip: varredura ascendente + queda grave. */
  noclipWhoosh() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const s = this._src(true);
    const bp = this._filter('bandpass', 200, 2);
    bp.frequency.setValueAtTime(150, t);
    bp.frequency.exponentialRampToValueAtTime(5000, t + 1.2);
    const g = this._gain(0);
    this._env(g, t, 0.6, 0.6, 0.9);
    s.connect(bp).connect(g).connect(this.master);
    s.start(t, 0, 1.6);
    this._tone(this.master, t, { type: 'sawtooth', freq: 120, to: 25, peak: 0.35, attack: 0.05, release: 1.4 });
  }
  /** Golpe de "glitch" (tropeço da cutscene, distorção). */
  glitchHit() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const sh = this.ctx.createWaveShaper();
    sh.curve = this._distortionCurve(80);
    const g = this._gain(0.5);
    sh.connect(g).connect(this.master);
    this._tone(sh, t, { type: 'sawtooth', freq: 48, to: 30, peak: 0.8, attack: 0.01, release: 1.2 });
    this._tone(sh, t, { type: 'square', freq: 63, to: 41, peak: 0.4, attack: 0.01, release: 1.0 });
    for (let i = 0; i < 8; i++) this._noiseHit(sh, t + Math.random() * 0.9, { type: 'highpass', freq: 2000, peak: 0.4, attack: 0.001, release: 0.03 });
  }
  impact() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._tone(this.master, t, { freq: 70, to: 28, peak: 1, attack: 0.003, release: 0.6 });
    this._noiseHit(this.master, t, { type: 'lowpass', freq: 400, peak: 0.9, attack: 0.002, release: 0.4, buffer: this.brown });
    this._noiseHit(this.sfx, t + 0.02, { freq: 1200, q: 1, peak: 0.3, release: 0.15 });
  }
  /** Lâmpada fluorescente acendendo: tique-tique + "ping" do reator. */
  fluorescentIgnite() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) setTimeout(() => this.crackle(null, 0.5 + Math.random() * 0.4), i * 260 + Math.random() * 80);
    this._tone(this.sfx, t + 0.8, { freq: 2100, to: 2000, peak: 0.12, attack: 0.01, release: 1.2 });
  }
  doorUnlock(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 4);
    this._tone(out, t, { freq: 70, to: 30, peak: 1, attack: 0.003, release: 0.5 });
    [440, 554.37, 659.25, 880].forEach((f, i) => this._tone(this.sfx, t + 0.3 + i * 0.12, { freq: f, peak: 0.1, attack: 0.05, release: 1.6 }));
  }
  splash(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    this._noiseHit(out, t, { freq: 1100, q: 0.8, peak: 0.6, attack: 0.01, release: 0.6 });
    for (let i = 0; i < 5; i++) this._tone(out, t + 0.1 + Math.random() * 0.5, { freq: 400 + Math.random() * 500, to: 1200, peak: 0.08, attack: 0.005, release: 0.05 });
  }
  elevatorDing(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 3);
    const t = this.ctx.currentTime;
    this._tone(out, t, { freq: 1046, peak: 0.25, release: 1.5 });
    this._tone(out, t, { freq: 2093, peak: 0.08, release: 1.2 });
  }
  steamBurst(pos) {
    if (!this.ready) return;
    this._hit('steam', this._out(pos, 2), 0.6);
  }
  powerDown() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._tone(this.master, t, { type: 'sawtooth', freq: 120, to: 18, peak: 0.25, attack: 0.02, release: 1.6 });
    this._tone(this.master, t, { freq: 70, to: 30, peak: 0.6, attack: 0.003, release: 0.4 });
  }
  powerUp() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._tone(this.master, t, { freq: 70, to: 40, peak: 0.5, attack: 0.003, release: 0.3 });
    this._tone(this.master, t + 0.1, { type: 'sawtooth', freq: 20, to: 120, peak: 0.15, attack: 0.5, release: 0.6 });
  }
  /** Transmissão de rádio: estática + bipes (ao abrir rádios / anomalias). */
  radio(pos, seconds = 2) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    this._noiseHit(out, t, { freq: 2000, q: 0.5, peak: 0.35, attack: 0.05, release: seconds });
    for (let i = 0; i < 3; i++) this._tone(out, t + 0.2 + i * 0.4, { freq: 1600, peak: 0.08, release: 0.1 });
  }
  staticBurst() {
    if (!this.ready) return;
    this._noiseHit(this.master, this.ctx.currentTime, { type: 'highpass', freq: 2000, peak: 0.25, attack: 0.002, release: 0.18 });
  }

  /** Lâmpada queimando: estalo seco + zumbido morrendo. */
  bulbPop(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2.5);
    this._noiseHit(out, t, { type: 'highpass', freq: 2500, peak: 0.55, attack: 0.001, release: 0.05 });
    this._tone(out, t, { type: 'sawtooth', freq: 120, to: 40, peak: 0.12, attack: 0.002, release: 0.6 });
  }
  /** Água jorrando de um cano (loop posicional). */
  waterLoop(pos, gain = 0.5) {
    if (!this.ready) return null;
    const out = this.createEmitter(pos.x, pos.y ?? 1.5, pos.z, 1.2, 1.4);
    const s = this._src(true);
    const g = this._gain(gain);
    s.connect(this._filter('bandpass', 1100, 0.7)).connect(g).connect(out);
    const s2 = this._src(true, this.brown);
    s2.connect(this._filter('lowpass', 300)).connect(this._gain(gain * 0.8)).connect(out);
    s.start(0, Math.random() * 2);
    s2.start(0, Math.random() * 2);
    return {
      set: (v) => g.gain.setTargetAtTime(v * gain, this.ctx.currentTime, 0.1),
      stop: () => {
        s.stop();
        s2.stop();
        out.disconnect();
      },
    };
  }
  /** Porta automática deslizando. */
  slide(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    this._noiseHit(out, t, { freq: 500, q: 1.2, peak: 0.25, attack: 0.05, release: 0.4 });
    this._tone(out, t, { type: 'triangle', freq: 220, to: 180, peak: 0.05, attack: 0.05, release: 0.4 });
  }
}
