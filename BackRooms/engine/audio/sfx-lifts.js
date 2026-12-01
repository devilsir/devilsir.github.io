// =============================================================================
// engine/audio/sfx-lifts.js — elevadores e escadas: botão, motor (viagem),
// rangido de metal, passos subindo/descendo, entulho.
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================
export class AudioLiftSfx {
  /** Envelope sustentado (o _env padrão só decai). */
  _sustain(g, t, peak, dur, attack = 0.35, release = 0.6) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + Math.max(attack, dur - release));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
  }

  /** Botão de chamada: clique + bipe (ou só o clique morto). */
  liftButton(pos, ok = true) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    this._noiseHit(out, t, { freq: 3200, q: 6, peak: 0.35, attack: 0.001, release: 0.03 });
    if (ok) this._tone(out, t + 0.04, { freq: 1568, peak: 0.08, attack: 0.005, release: 0.25 });
  }

  /** Motor e cabos durante a viagem (`shaky` = defeituoso: pancadas de metal). */
  liftMotor(seconds = 2, shaky = false, pos = null) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = pos ? this._out(pos, 3) : this.sfx;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(46, t);
    o.frequency.linearRampToValueAtTime(shaky ? 38 : 52, t + seconds);
    const lp = this._filter('lowpass', 260, 0.7);
    const g = this._gain(0);
    this._sustain(g, t, shaky ? 0.16 : 0.1, seconds);
    o.connect(lp).connect(g).connect(out);
    o.start(t);
    o.stop(t + seconds + 0.1);
    // chiado dos cabos
    const s = this._src(true);
    const f = this._filter('bandpass', 700, 0.6);
    const g2 = this._gain(0);
    this._sustain(g2, t, 0.05, seconds);
    s.connect(f).connect(g2).connect(out);
    s.start(t, Math.random(), seconds + 0.1);
    if (shaky) {
      for (let i = 0; i < 4; i++) {
        const at = t + 0.3 + Math.random() * Math.max(0.2, seconds - 0.5);
        this._tone(out, at, { freq: 90, to: 45, peak: 0.45, attack: 0.003, release: 0.3 });
        this._noiseHit(out, at, { freq: 1700 + Math.random() * 900, q: 4, peak: 0.25, attack: 0.002, release: 0.35 });
      }
    }
  }

  /** Rangido longo de metal (portas emperradas, cabo cedendo). */
  liftGroan(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 3);
    this._tone(out, t, { type: 'sawtooth', freq: 160 + Math.random() * 60, to: 70, peak: 0.12, attack: 0.15, release: 1.1 });
    this._noiseHit(out, t + 0.05, { freq: 1300, q: 8, peak: 0.18, attack: 0.2, release: 0.9 });
  }

  /** Passos numa escada de concreto (subindo = mais pesados, descendo = mais rápidos). */
  stairSteps(up = true) {
    if (!this.ready) return;
    for (let i = 0; i < 6; i++) setTimeout(() => this.footstep('concrete', false, up ? 0.9 - i * 0.08 : 0.8 - i * 0.1), i * (up ? 260 : 200));
  }

  /** Pedrinhas e concreto rolando. */
  rubble(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const out = this._out(pos, 2);
    for (let i = 0; i < 7; i++) this._noiseHit(out, t + i * 0.06 + Math.random() * 0.08, { type: 'lowpass', freq: 900 + Math.random() * 1500, peak: 0.2, attack: 0.002, release: 0.08 });
    this._tone(out, t, { freq: 70, to: 40, peak: 0.2, attack: 0.005, release: 0.3 });
  }
}
