// =============================================================================
// engine/audio/sfx-bestiary.js — Vozes e passos das criaturas novas, e os sons dos
// níveis, armadilhas e eventos novos. Usa as gravações quando ajudam (rosnados,
// respiração, risada) e o sintetizador para o resto.
//   creatureVoice(emissor, voz, bravo)   hound | clump | crawler | moth | toon | leviathan | skin
//   creatureStep(emissor, voz, correndo)
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================
const R = (a, b) => a + Math.random() * (b - a);

export class AudioBestiary {
  /** @returns {boolean} false = sem voz própria (usa entityVoice) */
  creatureVoice(emitter, voice, aggressive = false) {
    if (!this.ready || !emitter) return true;
    const t = this.ctx.currentTime;
    switch (voice) {
      case 'hound':
        this.playSample('growl', { out: emitter, gain: aggressive ? 1.1 : 0.55, rate: R(1.15, 1.4) });
        if (!aggressive) this.playSample('creature_breath', { out: emitter, gain: 0.5, rate: 1.5, duration: 1.6, fadeOut: 0.3 });
        return true;
      case 'clump':
        // borbulho de carne e várias bocas respirando
        for (let i = 0; i < (aggressive ? 14 : 8); i++) this._tone(emitter, t + i * R(0.05, 0.1), { freq: R(90, 240), to: R(50, 110), peak: aggressive ? 0.4 : 0.22, attack: 0.01, release: R(0.05, 0.12) });
        this.playSample('creature_breath', { out: emitter, gain: aggressive ? 0.9 : 0.5, rate: R(0.55, 0.7), duration: 2.2, fadeOut: 0.5 });
        if (aggressive) this.playSample('grunt', { out: emitter, gain: 0.8, rate: 0.6 });
        return true;
      case 'crawler':
        // estalos: é assim que ele enxerga
        for (let i = 0; i < (aggressive ? 16 : 7); i++) this._noiseHit(emitter, t + i * (aggressive ? 0.045 : R(0.07, 0.12)), { freq: R(2400, 4200), q: 9, peak: aggressive ? 1.1 : 0.6, attack: 0.001, release: 0.018 });
        if (aggressive) this.playSample('screech', { out: emitter, gain: 0.8, rate: R(1.3, 1.6), duration: 1.2, fadeOut: 0.4 });
        return true;
      case 'moth':
        for (let i = 0; i < 10; i++) this._noiseHit(emitter, t + i * 0.055, { type: 'lowpass', freq: 420, peak: 0.5, attack: 0.012, release: 0.035 });
        this._tone(emitter, t, { type: 'sawtooth', freq: R(1500, 1900), to: R(900, 1200), peak: aggressive ? 0.16 : 0.05, attack: 0.04, release: aggressive ? 0.5 : 0.25 });
        return true;
      case 'toon':
        if (aggressive) this.playSample('creepy_laugh', { out: emitter, gain: 0.9, rate: R(1.3, 1.6) });
        else [523, 659, 784].forEach((f, i) => this._tone(emitter, t + i * 0.09, { type: 'triangle', freq: f * R(0.98, 1.02), peak: 0.16, attack: 0.005, release: 0.12 }));
        return true;
      case 'leviathan':
        this._tone(emitter, t, { freq: aggressive ? 88 : 60, to: aggressive ? 34 : 42, peak: aggressive ? 1.3 : 0.7, attack: 0.5, release: aggressive ? 2.4 : 3.2 });
        this._tone(emitter, t + 0.3, { type: 'triangle', freq: aggressive ? 240 : 170, to: 90, peak: 0.25, attack: 0.6, release: 2 });
        if (aggressive) this.playSample('demon_growl', { out: emitter, gain: 0.9, rate: 0.55 });
        return true;
      case 'skin':
        if (aggressive) {
          this.playSample('flesh_hit', { out: emitter, gain: 1, rate: 0.7 });
          this.playSample('screech', { out: emitter, gain: 0.9, rate: 0.8, delay: 0.35 });
        } else this.playSample('creature_breath', { out: emitter, gain: 0.35, rate: 1.1 });
        return true;
      case 'straw':
        for (let i = 0; i < 6; i++) this._noiseHit(emitter, t + i * R(0.03, 0.07), { type: 'highpass', freq: 3800, peak: 0.35, attack: 0.004, release: 0.05 });
        this._hit('creak', emitter, 0.5);
        return true;
      default:
        return false;
    }
  }

  creatureStep(emitter, voice, running = false) {
    if (!this.ready || !emitter) return;
    const t = this.ctx.currentTime;
    const v = running ? 1 : 0.6;
    if (voice === 'hound') {
      this._noiseHit(emitter, t, { type: 'lowpass', freq: 700, peak: 0.5 * v, attack: 0.004, release: 0.07 });
      this._noiseHit(emitter, t + 0.012, { freq: 3200, q: 3, peak: 0.24 * v, attack: 0.001, release: 0.02 }); // unhas
    } else if (voice === 'clump') {
      this._noiseHit(emitter, t, { type: 'lowpass', freq: 520, peak: 0.7 * v, attack: 0.008, release: 0.1 });
      this._noiseHit(emitter, t + 0.03, { freq: 1500, q: 2, peak: 0.18, attack: 0.01, release: 0.07 });
    } else if (voice === 'crawler') this._noiseHit(emitter, t, { freq: R(2200, 3000), q: 5, peak: 0.42 * v, attack: 0.001, release: 0.022 });
    else if (voice === 'toon') {
      this._tone(emitter, t, { type: 'square', freq: R(150, 190), to: 90, peak: 0.12 * v, attack: 0.003, release: 0.07 });
      this._noiseHit(emitter, t, { type: 'lowpass', freq: 900, peak: 0.3 * v, attack: 0.003, release: 0.05 });
    } else if (voice === 'straw') this.creatureVoice(emitter, 'straw');
  }

  // ---- armadilhas -----------------------------------------------------------
  trapSnap(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 3);
    const t = this.ctx.currentTime;
    this._noiseHit(out, t, { freq: 2600, q: 2, peak: 1.2, attack: 0.001, release: 0.06 });
    for (const f of [820, 1730, 2950]) this._tone(out, t, { freq: f, peak: 0.35, attack: 0.001, release: 0.35 });
    this.playSample('metal_bang', { pos, ref: 3, gain: 0.7, rate: 1.7, duration: 0.6, fadeOut: 0.3 });
  }

  cansRattle(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 4);
    const t = this.ctx.currentTime;
    for (let i = 0; i < 11; i++) for (const f of [1500, 2300]) this._tone(out, t + i * R(0.04, 0.09), { freq: f * R(0.8, 1.3), peak: 0.3 * (1 - i / 14), attack: 0.001, release: 0.08 });
  }

  zap(pos, gain = 0.6) {
    if (!this.ready) return;
    this.crackle(pos, gain * 1.6);
    const out = this._out(pos, 2);
    this._tone(out, this.ctx.currentTime, { type: 'sawtooth', freq: 100, to: 60, peak: 0.3 * gain, attack: 0.003, release: 0.22 });
  }

  woodSnap(pos, gain = 0.8) {
    if (!this.playSample?.('wood_crack', { pos, ref: 2.5, gain, rate: R(0.8, 1.1) }) && this.ready) this._hit('creak', this._out(pos, 2.5), gain);
  }

  gasHiss(pos, gain = 0.4) {
    if (!this.ready) return null;
    const out = this.createEmitter(pos.x, pos.y ?? 0.5, pos.z, 1.6, 1.6);
    const s = this._src(true);
    const f = this._filter('highpass', 2600, 0.7);
    const g = this._gain(gain * 0.25);
    s.connect(f).connect(g).connect(out);
    s.start();
    return { stop: () => (s.stop(), out.disconnect()) };
  }

  rockFall(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 4);
    const t = this.ctx.currentTime;
    for (let i = 0; i < 9; i++) this._noiseHit(out, t + i * R(0.02, 0.07), { type: 'lowpass', freq: R(300, 1400), peak: 1.1 * (1 - i / 10), attack: 0.003, release: R(0.06, 0.25) });
    this._tone(out, t, { freq: 70, to: 32, peak: 1, attack: 0.005, release: 0.5 });
  }

  carAlarm(pos, seconds = 9) {
    if (!this.ready) return null;
    const out = this.createEmitter(pos.x, 1, pos.z, 6, 1);
    const o = this.ctx.createOscillator();
    o.type = 'square';
    const g = this._gain(0.16);
    const lp = this._filter('lowpass', 2600);
    const t = this.ctx.currentTime;
    for (let i = 0; i < seconds * 2.5; i++) {
      o.frequency.setValueAtTime(i % 2 ? 880 : 660, t + i * 0.4);
      g.gain.setValueAtTime(0.16, t + i * 0.4);
      g.gain.setValueAtTime(0.02, t + i * 0.4 + 0.33);
    }
    o.connect(lp).connect(g).connect(out);
    o.start(t);
    o.stop(t + seconds);
    o.onended = () => out.disconnect();
    return { stop: () => { try { o.stop(); } catch (e) { /* já parou */ } } };
  }

  // ---- eventos e lugares -----------------------------------------------------
  /** Campainha de telefone antigo (uma chamada). */
  phoneRing(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 4);
    const t = this.ctx.currentTime;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) for (const f of [1310, 1640]) this._tone(out, t + k * 0.6 + i * 0.034, { freq: f, peak: 0.2, attack: 0.001, release: 0.05 });
  }

  /** Onda quebrando longe (Nível 6 → 7). */
  waveWash(pos, gain = 0.6) {
    if (!this.ready) return;
    const out = this._out(pos, 7);
    const t = this.ctx.currentTime;
    const s = this._src(true);
    const f = this._filter('lowpass', 300, 0.6);
    f.frequency.linearRampToValueAtTime(1500, t + 1.4);
    f.frequency.linearRampToValueAtTime(260, t + 4);
    const g = this._gain(0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 1.5);
    g.gain.linearRampToValueAtTime(0.0001, t + 4.2);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random(), 4.4);
  }

  /** Sinos do dia/noite da cidade desenhada. */
  townBell(low = false) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    for (let k = 0; k < 3; k++) [1, 2.01, 2.76, 5.4].forEach((m, i) => this._tone(this.sfx, t + k * 1.1, { freq: (low ? 196 : 392) * m, peak: 0.22 / (i + 1), attack: 0.003, release: 1.7 / (i * 0.5 + 1) }));
  }

  /** Bipes de fliperama. */
  arcadeBlip(pos, tune = 0) {
    if (!this.ready) return;
    const out = pos ? this._out(pos, 1.6) : this.sfx;
    const t = this.ctx.currentTime;
    const S = [[523, 659, 784, 1047], [392, 523, 392, 330], [880, 440, 880, 1175], [262, 262, 392, 392], [1047, 988, 784, 659]][tune % 5];
    S.forEach((f, i) => this._tone(out, t + i * 0.09, { type: 'square', freq: f, peak: 0.05, attack: 0.002, release: 0.07 }));
  }

  squeak(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 1.5);
    const t = this.ctx.currentTime;
    for (let i = 0; i < 1 + Math.floor(Math.random() * 3); i++) this._tone(out, t + i * 0.09, { freq: R(3200, 4600), to: R(2600, 3400), peak: 0.1, attack: 0.004, release: 0.05 });
  }

  // ---- camadas de ambiente ------------------------------------------------------
  /** Grilos/cigarras no campo. */
  _layer_crickets(d, out) {
    let timer = 0;
    return {
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        timer = R(0.5, 1.6) / (d.rate || 1);
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = R(-1, 1);
        pan.connect(out);
        const f = R(3900, 4700);
        const t = this.ctx.currentTime;
        for (let i = 0; i < 5; i++) this._tone(pan, t + i * 0.045, { freq: f, peak: (d.gain ?? 0.02) * R(0.5, 1), attack: 0.004, release: 0.025 });
      },
    };
  }

  /** Musiquinha de caixa: { notes:[midi…], tempo, wave, wobble } em laço. */
  _layer_tune(d, out) {
    let i = 0;
    let timer = 0.5;
    const lp = this._filter('lowpass', d.lowpass || 1800, 0.8);
    lp.connect(out);
    return {
      update: (dt) => {
        if (d.when && !d.when()) return;
        timer -= dt;
        if (timer > 0) return;
        timer += 60 / (d.tempo || 120) / 2;
        const n = d.notes[i++ % d.notes.length];
        if (!n) return;
        const bend = 1 + Math.sin(this.ctx.currentTime * 1.7) * (d.wobble || 0);
        for (const m of [n].flat()) this._tone(lp, this.ctx.currentTime, { type: d.wave || 'triangle', freq: 440 * 2 ** ((m - 69) / 12) * bend, peak: d.gain ?? 0.04, attack: 0.006, release: d.release || 0.24 });
      },
      stop: () => lp.disconnect(),
    };
  }

  /** Ondas indo e vindo. */
  _layer_waves(d, out) {
    let timer = 0;
    return {
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        timer = R(3, 5.5);
        const t = this.ctx.currentTime;
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = R(-0.8, 0.8);
        pan.connect(out);
        const s = this._src(true);
        const f = this._filter('lowpass', 260, 0.5);
        f.frequency.linearRampToValueAtTime(R(700, 1300), t + 1.8);
        f.frequency.linearRampToValueAtTime(220, t + 5);
        const g = this._gain(0.0001);
        g.gain.linearRampToValueAtTime(d.gain ?? 0.1, t + 1.8);
        g.gain.linearRampToValueAtTime(0.0001, t + 5);
        s.connect(f).connect(g).connect(pan);
        s.start(t, Math.random(), 5.2);
      },
    };
  }

  /** Fliperama cheio, sem ninguém. */
  _layer_arcade(d, out) {
    let timer = 1;
    return {
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        timer = R(0.25, 1.3);
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = R(-1, 1);
        pan.connect(out);
        const t = this.ctx.currentTime;
        const base = [262, 330, 392, 523, 659][Math.floor(Math.random() * 5)];
        const n = 2 + Math.floor(Math.random() * 5);
        for (let i = 0; i < n; i++) this._tone(pan, t + i * 0.07, { type: 'square', freq: base * [1, 1.25, 1.5, 2, 0.75][Math.floor(Math.random() * 5)], peak: (d.gain ?? 0.02) * R(0.4, 1), attack: 0.002, release: 0.05 });
      },
    };
  }
}
