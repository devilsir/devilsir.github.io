// =============================================================================
// engine/audio/ambience.js — ambientes por bioma (camadas: ruído, tons, gotas, chuva, gerador, rádio, jazz, festa, sirene)
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================
import { midi } from './engine.js';

export class AudioAmbience {
  // ---------------------------------------------------------------------------
  // Ambientes de bioma
  // ---------------------------------------------------------------------------
  /**
   * Troca o ambiente com crossfade.
   * @param {{hum?:object, reverb?:object, layers:object[]}} def
   */
  setAmbience(def) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    // desliga as camadas antigas
    const old = this.layers;
    const oldGain = this.ambienceGain;
    if (oldGain) {
      oldGain.gain.setTargetAtTime(0.0001, t, 0.4);
      setTimeout(() => {
        old.forEach((l) => l.stop?.());
        oldGain.disconnect();
      }, 2500);
    }
    this.ambienceGain = this._gain(0.0001);
    this.ambienceGain.connect(this.amb);
    this.ambienceGain.gain.setTargetAtTime(1, t + 0.2, 0.5);
    this.layers = (def.layers || []).map((l) => this._makeLayer(l, this.ambienceGain)).filter(Boolean);
    this.setHumProfile(def.hum || { gain: 0 });
    if (def.reverb) this.setReverb(def.reverb);
  }

  _makeLayer(def, out) {
    const fn = this[`_layer_${def.type}`];
    return fn ? fn.call(this, def, out) : null;
  }

  /** Ruído filtrado contínuo (vento, chiado, ventilação, vapor). */
  _layer_noise(d, out) {
    const src = this._src(true, d.color === 'brown' ? this.brown : this.noise);
    const f = this._filter(d.filter || 'lowpass', d.freq || 400, d.q || 0.7);
    const g = this._gain(d.gain ?? 0.05);
    src.connect(f).connect(g).connect(out);
    src.start();
    const nodes = [src];
    if (d.lfo) {
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = d.lfo.rate;
      const lg = this._gain(d.lfo.depth);
      lfo.connect(lg).connect(d.lfo.target === 'gain' ? g.gain : f.frequency);
      lfo.start();
      nodes.push(lfo);
    }
    return { stop: () => nodes.forEach((n) => n.stop()) };
  }

  /** Tons sustentados (transformadores, drones de máquinas). */
  _layer_tone(d, out) {
    const f = this._filter('lowpass', d.filter || 800, 0.8);
    const g = this._gain(d.gain ?? 0.05);
    f.connect(g).connect(out);
    const nodes = d.freqs.map((fr, i) => {
      const o = this.ctx.createOscillator();
      o.type = d.wave || (i === 0 ? 'sine' : 'sawtooth');
      o.frequency.value = fr;
      o.connect(this._gain(1 / (i + 1))).connect(f);
      o.start();
      return o;
    });
    if (d.tremolo) {
      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = d.tremolo;
      lfo.connect(this._gain((d.gain ?? 0.05) * 0.4)).connect(g.gain);
      lfo.start();
      nodes.push(lfo);
    }
    return { stop: () => nodes.forEach((n) => n.stop()) };
  }

  /** Gotas d'água aleatórias (vão para o reverb). */
  _layer_drips(d, out) {
    let timer = Math.random();
    return {
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        timer = (0.3 + Math.random() * 1.7) / (d.rate || 1);
        const t = this.ctx.currentTime;
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = Math.random() * 2 - 1;
        pan.connect(out);
        pan.connect(this.reverb);
        const f = 900 + Math.random() * 1600;
        this._tone(pan, t, { freq: f, to: f * 0.55, peak: (d.gain ?? 0.05) * (0.4 + Math.random()), attack: 0.002, release: 0.12 });
      },
    };
  }

  /** Impactos distantes aleatórios: metal | hydraulic | creak | thunder | clang | knock */
  _layer_hits(d, out) {
    let timer = 2 + Math.random() * 4;
    return {
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        timer = (3 + Math.random() * 9) / (d.rate || 1);
        const pan = this.ctx.createStereoPanner();
        pan.pan.value = Math.random() * 1.6 - 0.8;
        const lp = this._filter('lowpass', 2500);
        lp.connect(pan).connect(out);
        pan.connect(this.reverb);
        this._hit(d.kind, lp, d.gain ?? 0.2);
      },
    };
  }
  _hit(kind, out, vol) {
    const t = this.ctx.currentTime;
    switch (kind) {
      case 'metal':
        this._noiseHit(out, t, { freq: 1800, q: 6, peak: vol, release: 0.15 });
        for (const f of [523, 1347, 2290]) this._tone(out, t, { freq: f * (0.9 + Math.random() * 0.2), peak: vol * 0.25, release: 1.2 });
        break;
      case 'hydraulic':
        this._tone(out, t, { freq: 55, to: 35, peak: vol, release: 0.5 });
        this._noiseHit(out, t + 0.05, { type: 'highpass', freq: 3000, peak: vol * 0.5, attack: 0.05, release: 0.9 });
        break;
      case 'creak': {
        const o = this.ctx.createOscillator();
        o.type = 'sawtooth';
        const f0 = 90 + Math.random() * 60;
        o.frequency.setValueAtTime(f0, t);
        o.frequency.linearRampToValueAtTime(f0 * (1.3 + Math.random() * 0.4), t + 0.8);
        const bp = this._filter('bandpass', 700, 5);
        const g = this._gain(0);
        this._env(g, t, vol * 0.5, 0.15, 0.8);
        const trem = this.ctx.createOscillator();
        trem.frequency.value = 18 + Math.random() * 10;
        trem.connect(this._gain(vol * 0.3)).connect(g.gain);
        o.connect(bp).connect(g).connect(out);
        o.start(t);
        trem.start(t);
        o.stop(t + 1.1);
        trem.stop(t + 1.1);
        break;
      }
      case 'thunder':
        this._noiseHit(out, t, { type: 'lowpass', freq: 140, peak: vol * 1.5, attack: 0.3, release: 3, buffer: this.brown });
        break;
      case 'clang':
        this._noiseHit(out, t, { freq: 600, q: 3, peak: vol, release: 0.3 });
        for (const f of [180, 413, 977]) this._tone(out, t, { type: 'triangle', freq: f, peak: vol * 0.2, release: 2 });
        break;
      case 'knock':
        for (let i = 0; i < 3; i++) {
          this._tone(out, t + i * 0.22, { freq: 140, to: 80, peak: vol, release: 0.08 });
          this._noiseHit(out, t + i * 0.22, { freq: 500, q: 2, peak: vol * 0.6, release: 0.05 });
        }
        break;
      case 'steam':
        this._noiseHit(out, t, { type: 'highpass', freq: 2500, peak: vol, attack: 0.08, release: 1.4 });
        break;
      default:
        this._noiseHit(out, t, { freq: 800, peak: vol, release: 0.2 });
    }
  }

  /** Chuva (no vidro se `glass`). */
  _layer_rain(d, out) {
    const src = this._src(true);
    const hp = this._filter('highpass', d.glass ? 1200 : 700);
    const lp = this._filter('lowpass', d.glass ? 5000 : 7000);
    const g = this._gain(d.gain ?? 0.05);
    src.connect(hp).connect(lp).connect(g).connect(out);
    src.start();
    let timer = 0;
    return {
      stop: () => src.stop(),
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        timer = 0.02 + Math.random() * 0.12;
        const t = this.ctx.currentTime;
        this._tone(out, t, { freq: 2500 + Math.random() * 3000, peak: (d.gain ?? 0.05) * 0.3, attack: 0.001, release: 0.015 });
      },
    };
  }

  /** Gerador a diesel (abrigos). */
  _layer_generator(d, out) {
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 29;
    const lp = this._filter('lowpass', 220, 2);
    const g = this._gain(d.gain ?? 0.06);
    o.connect(lp).connect(g).connect(out);
    const src = this._src(true, this.brown);
    src.connect(this._filter('lowpass', 500)).connect(g);
    const trem = this.ctx.createOscillator();
    trem.frequency.value = 12;
    trem.connect(this._gain((d.gain ?? 0.06) * 0.6)).connect(g.gain);
    [o, src, trem].forEach((n) => n.start());
    return { stop: () => [o, src, trem].forEach((n) => n.stop()) };
  }

  /** Murmúrio de vozes num rádio distante. */
  _layer_chatter(d, out) {
    const src = this._src(true);
    const f1 = this._filter('bandpass', 500, 8);
    const f2 = this._filter('bandpass', 1500, 8);
    const g = this._gain(0);
    const hp = this._filter('highpass', 300);
    src.connect(f1).connect(g);
    src.connect(f2).connect(g);
    g.connect(hp).connect(out);
    src.start();
    let timer = 0;
    let talking = 0;
    return {
      stop: () => src.stop(),
      update: (dt) => {
        timer -= dt;
        if (timer > 0) return;
        const t = this.ctx.currentTime;
        if (talking <= 0) {
          talking = Math.random() < 0.6 ? 6 + Math.random() * 14 : 0;
          timer = talking ? 0 : 1.5 + Math.random() * 3;
          g.gain.setTargetAtTime(0, t, 0.05);
          return;
        }
        talking--;
        timer = 0.09 + Math.random() * 0.14;
        f1.frequency.setTargetAtTime(350 + Math.random() * 500, t, 0.02);
        f2.frequency.setTargetAtTime(1100 + Math.random() * 1200, t, 0.02);
        g.gain.setTargetAtTime((d.gain ?? 0.05) * (0.3 + Math.random()), t, 0.02);
      },
    };
  }

  /** Jazz dos anos 20 distante e distorcido (sequenciador com swing). */
  _layer_jazz(d, out) {
    const ctx = this.ctx;
    const bus = this._gain(1);
    const shaper = ctx.createWaveShaper();
    shaper.curve = this._distortionCurve(5);
    const lp = this._filter('lowpass', 1500, 0.7);
    const hp = this._filter('highpass', 180);
    const g = this._gain(d.gain ?? 0.08);
    bus.connect(shaper).connect(hp).connect(lp).connect(g).connect(out);
    // "wow & flutter" da fita: LFO no detune de todas as notas
    const wow = ctx.createOscillator();
    wow.frequency.value = 0.45;
    const wowG = this._gain(22);
    wow.connect(wowG);
    wow.start();
    const prog = [
      [62, 65, 69, 72],
      [67, 71, 74, 77],
      [60, 64, 67, 71],
      [69, 73, 76, 79],
    ];
    const beat = 60 / 92;
    let next = ctx.currentTime + 0.1;
    let step = 0;
    const schedule = (s, t) => {
      const bar = Math.floor(s / 8) % 4;
      const chord = prog[bar];
      const beatIdx = Math.floor(s / 2) % 4;
      const on = s % 2 === 0;
      if (on) {
        const walk = beatIdx === 0 ? chord[0] : beatIdx === 3 ? prog[(bar + 1) % 4][0] + (Math.random() < 0.5 ? 1 : -1) : chord[Math.floor(Math.random() * 3)];
        this._tone(bus, t, { type: 'triangle', freq: midi(walk - 24), peak: 0.32, attack: 0.01, release: beat * 0.9, detuneNode: wowG });
        this._noiseHit(bus, t, { type: 'highpass', freq: 7000, peak: 0.05, release: 0.12 });
      } else if (s % 4 === 3) {
        this._noiseHit(bus, t, { type: 'highpass', freq: 7500, peak: 0.035, release: 0.08 });
      }
      if (s % 8 === 3 || s % 8 === 4) {
        for (const n of chord) {
          this._tone(bus, t, { type: 'triangle', freq: midi(n), peak: 0.045, attack: 0.005, release: 0.5, detuneNode: wowG });
          this._tone(bus, t, { type: 'sine', freq: midi(n + 12), peak: 0.02, attack: 0.005, release: 0.3, detuneNode: wowG });
        }
      }
      // falhas de fita
      if (s % 8 === 0 && Math.random() < 0.06) {
        bus.gain.setValueAtTime(0.05, t);
        bus.gain.setValueAtTime(1, t + 0.15 + Math.random() * 0.3);
      }
    };
    return {
      stop: () => wow.stop(),
      update: () => {
        while (next < ctx.currentTime + 0.3) {
          schedule(step, next);
          next += step % 2 === 0 ? beat * 0.62 : beat * 0.38;
          step++;
        }
      },
    };
  }

  /** Música de festa abafada (como se viesse de outra sala). */
  _layer_party(d, out) {
    const ctx = this.ctx;
    const bus = this._gain(1);
    const lp = this._filter('lowpass', 650, 1.2);
    const g = this._gain(d.gain ?? 0.12);
    bus.connect(lp).connect(g).connect(out);
    const chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
    let tempo = 60 / 124 / 4;
    let next = ctx.currentTime + 0.1;
    let step = 0;
    return {
      update: () => {
        while (next < ctx.currentTime + 0.25) {
          const t = next;
          const s = step % 16;
          const chord = chords[Math.floor(step / 16) % 4];
          if (s % 4 === 0) this._tone(bus, t, { freq: 110, to: 45, peak: 0.7, release: 0.18 });
          if (s === 4 || s === 12) this._noiseHit(bus, t, { freq: 1500, q: 0.8, peak: 0.25, release: 0.12 });
          if (s % 4 === 2) {
            this._noiseHit(bus, t, { type: 'highpass', freq: 8000, peak: 0.08, release: 0.04 });
            this._tone(bus, t, { type: 'sawtooth', freq: midi(chord[0] - 24), peak: 0.18, release: 0.15 });
          }
          if (s === 0) for (const n of chord) this._tone(bus, t, { type: 'square', freq: midi(n), peak: 0.04, release: 0.4 });
          // de vez em quando a "fita" desacelera, deixando tudo mais sinistro
          tempo = Math.random() < 0.002 ? (60 / 90 / 4) : tempo + (60 / 124 / 4 - tempo) * 0.02;
          next += tempo;
          step++;
        }
      },
    };
  }

  /** Sirene de emergência (Nível !). */
  _layer_siren(d, out) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 700;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = d.rate || 0.4;
    lfo.connect(this._gain(240)).connect(o.frequency);
    const bp = this._filter('bandpass', 900, 1.5);
    const g = this._gain(d.gain ?? 0.08);
    o.connect(bp).connect(g).connect(out);
    const beep = ctx.createOscillator();
    beep.type = 'square';
    beep.frequency.value = 960;
    const bg = this._gain(0);
    const gate = ctx.createOscillator();
    gate.type = 'square';
    gate.frequency.value = 1.5;
    gate.connect(this._gain((d.gain ?? 0.08) * 0.25)).connect(bg.gain);
    beep.connect(this._filter('bandpass', 960, 4)).connect(bg).connect(out);
    [o, lfo, beep, gate].forEach((n) => n.start());
    return { stop: () => [o, lfo, beep, gate].forEach((n) => n.stop()) };
  }
}
