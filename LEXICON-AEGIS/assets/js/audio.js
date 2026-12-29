(function () {
  'use strict';
  // Todo o som é sintetizado na hora: nenhum arquivo de áudio, nada para baixar.
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  // Acordes de cada setor (notas MIDI). Quatro compassos em laço.
  const SCORES = {
    6: { bpm: 74, chords: [[50, 57, 62, 66], [47, 54, 62, 66], [43, 55, 59, 62], [45, 57, 61, 64]] },
    7: { bpm: 80, chords: [[45, 57, 60, 64], [41, 53, 60, 64], [48, 55, 60, 64], [43, 55, 59, 62]] },
    8: { bpm: 78, chords: [[52, 59, 64, 67], [48, 55, 64, 67], [43, 55, 62, 67], [50, 57, 62, 66]] },
    9: { bpm: 72, chords: [[49, 56, 61, 64], [45, 57, 61, 64], [52, 59, 64, 68], [47, 54, 59, 63]] }
  };

  class LexiconAudioEngine {
    constructor() { this.ctx = null; this.timer = null; this.score = null; this.step = 0; this.nextTime = 0; this.tension = false; }

    ensure() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = this.ctx = new AudioCtx();
        const limiter = ctx.createDynamicsCompressor(); limiter.threshold.value = -14; limiter.ratio.value = 6; limiter.connect(ctx.destination);
        this.out = ctx.createGain(); this.out.gain.value = .9; this.out.connect(limiter);
        // Eco curto compartilhado: dá profundidade sem precisar de reverb pesado.
        const send = this.echo = ctx.createGain(); send.gain.value = .32;
        const delay = ctx.createDelay(1); delay.delayTime.value = .29;
        const feedback = ctx.createGain(); feedback.gain.value = .38;
        const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2100;
        send.connect(delay); delay.connect(tone); tone.connect(feedback); feedback.connect(delay); tone.connect(this.out);
        const length = Math.floor(ctx.sampleRate * .6), buffer = this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    volume(channel) { return Number(window.LexiconStorage?.state?.settings?.[channel] ?? 0.6); }

    tone(freq, duration, { type = 'sine', gain = .1, when = 0, to = null, channel = 'sfx', echo = 0, attack = .006 } = {}) {
      const level = gain * this.volume(channel); if (level <= 0) return;
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime + when, osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, t); if (to) osc.frequency.exponentialRampToValueAtTime(to, t + duration);
      amp.gain.setValueAtTime(.0001, t); amp.gain.exponentialRampToValueAtTime(level, t + attack); amp.gain.exponentialRampToValueAtTime(.0001, t + duration);
      osc.connect(amp); amp.connect(this.out);
      if (echo) { const s = ctx.createGain(); s.gain.value = echo; amp.connect(s); s.connect(this.echo); }
      osc.start(t); osc.stop(t + duration + .03);
    }
    noise(duration, { gain = .1, when = 0, from = 1200, to = 300, q = .8, type = 'bandpass' } = {}) {
      const level = gain * this.volume('sfx'); if (level <= 0) return;
      const ctx = this.ensure(); if (!ctx) return;
      const t = ctx.currentTime + when, src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
      src.buffer = this.noiseBuffer; filter.type = type; filter.Q.value = q;
      filter.frequency.setValueAtTime(from, t); filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + duration);
      amp.gain.setValueAtTime(level, t); amp.gain.exponentialRampToValueAtTime(.0001, t + duration);
      src.connect(filter); filter.connect(amp); amp.connect(this.out); src.start(t); src.stop(t + duration + .02);
    }
    bells(notes, gap = .07, gain = .08, length = .5) { notes.forEach((n, i) => { this.tone(midi(n), length, { type: 'sine', gain, when: i * gap, echo: .8 }); this.tone(midi(n + 12), length * .5, { type: 'triangle', gain: gain * .25, when: i * gap }); }); }

    ui() { this.tone(880, .05, { type: 'sine', gain: .05, channel: 'ui' }); }
    word() { this.tone(620 + Math.random() * 90, .07, { type: 'triangle', gain: .07, channel: 'ui' }); }
    correct() { this.bells([74, 78, 81], .075, .085); }
    incorrect() { this.tone(210, .26, { type: 'triangle', gain: .1, to: 150 }); }
    combo(level = 1) { const n = 74 + Math.min(8, level) * 2; this.bells([n, n + 7], .06, .05, .3); }
    core() { this.bells([69, 74, 78, 81, 86], .07, .075, .8); }
    checkpoint() { this.noise(.4, { gain: .07, from: 500, to: 2400 }); this.bells([62, 69, 74], .1, .07, .7); }
    gate() { this.noise(.9, { gain: .06, from: 300, to: 3600, q: .5 }); this.bells([62, 66, 69, 74, 78], .11, .07, 1); }
    plank(i = 0) { this.tone(midi(62 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i % 12]), .35, { type: 'triangle', gain: .09, echo: .5 }); }
    warning() { this.tone(82, .8, { type: 'sawtooth', gain: .07, to: 62 }); this.tone(87, .8, { type: 'sawtooth', gain: .05, to: 60, when: .02 }); this.noise(.7, { gain: .06, from: 200, to: 80 }); }
    victory() { this.bells([62, 66, 69, 74, 78, 81, 86], .12, .085, 1.2); }
    achievement() { this.bells([81, 85, 88], .08, .06, .6); }
    shot(charged = false) { if (charged) { this.tone(520, .28, { type: 'triangle', gain: .12, to: 180, echo: .4 }); this.noise(.2, { gain: .07, from: 2600, to: 500 }); } else this.tone(980, .09, { type: 'triangle', gain: .055, to: 420 }); }
    jump() { this.tone(300, .13, { type: 'sine', gain: .08, to: 520 }); }
    airJump() { this.tone(420, .16, { type: 'sine', gain: .08, to: 820, echo: .3 }); }
    land() { this.noise(.08, { gain: .05, from: 420, to: 120, type: 'lowpass' }); }
    dash() { this.noise(.2, { gain: .11, from: 900, to: 3200, q: .6 }); }
    hit() { this.tone(160, .2, { type: 'square', gain: .06, to: 60 }); this.noise(.16, { gain: .09, from: 900, to: 140 }); }
    splash() { this.noise(.18, { gain: .08, from: 1500, to: 220, q: 1.4 }); }
    ink() { this.noise(.45, { gain: .1, from: 500, to: 90, type: 'lowpass' }); }

    startMusic(year = 6) {
      this.stopMusic();
      this.score = SCORES[year] || SCORES[6]; this.step = 0; this.tension = false;
      this.timer = setInterval(() => this.schedule(), 120);
    }
    schedule() {
      const level = this.volume('music'); if (level <= 0 || document.hidden) { this.nextTime = 0; return; }
      const ctx = this.ensure(); if (!ctx || ctx.state !== 'running') return;
      if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + .05;
      const eighth = 60 / this.score.bpm / 2;
      while (this.nextTime < ctx.currentTime + .35) {
        const chord = this.score.chords[Math.floor(this.step / 16) % 4], beat = this.step % 16, when = this.nextTime - ctx.currentTime;
        const play = (n, d, o) => this.tone(midi(n), d, Object.assign({ channel: 'music', when }, o));
        if (beat === 0) { chord.slice(1).forEach(n => play(n, eighth * 17, { type: 'triangle', gain: .034, attack: 1.1 })); play(chord[0] - 12, eighth * 16, { type: 'sine', gain: .1, attack: .3 }); }
        if (beat === 8) play(chord[0] - 12, eighth * 8, { type: 'sine', gain: .07, attack: .1 });
        const pattern = [0, 2, 3, 1, 2, 3, 1, 2];
        if (beat % 2 === 0 || (this.step * 7) % 5 === 0) play(chord[pattern[(this.step * 3 + (beat >> 2)) % 8]] + 12, .7, { type: 'sine', gain: .045, echo: .7 });
        if (this.tension && beat % 2 === 0) play(chord[0] - 12, .14, { type: 'sawtooth', gain: .035 });
        this.step++; this.nextTime += eighth;
      }
    }
    setTension(on) { this.tension = !!on; }
    stopMusic() { clearInterval(this.timer); this.timer = null; this.nextTime = 0; }

    canSpeak() { return 'speechSynthesis' in window && this.volume('voice') > 0; }
    speak(text, rate = 1) {
      if (!this.canSpeak()) return false;
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text));
      utterance.lang = 'en-US'; utterance.rate = Math.max(.55, Math.min(1.15, rate)); utterance.volume = this.volume('voice');
      const voices = speechSynthesis.getVoices(), english = voices.filter(v => /^en(-|_)/i.test(v.lang));
      const preferred = english.find(v => /Google|Microsoft|Samantha|Daniel/i.test(v.name)) || english[0];
      if (preferred) utterance.voice = preferred;
      speechSynthesis.speak(utterance); return true;
    }
    hush() { if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  }
  window.LexiconAudio = new LexiconAudioEngine();
})();
