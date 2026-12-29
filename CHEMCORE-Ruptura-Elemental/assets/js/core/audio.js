// Som sintetizado: trilha ambiente por setor e efeitos, sem nenhum arquivo externo.
(function(){
  const C = window.ChemCore = window.ChemCore || {};
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  // Acordes (notas MIDI) e escala das notas soltas de cada setor.
  const SCORE = {
    0:{chords:[[45, 52, 59, 64], [41, 48, 57, 64], [43, 50, 59, 62], [40, 47, 55, 64]], bells:[69, 71, 76, 78, 81, 83], beat:1.05, tone:900},
    1:{chords:[[45, 52, 59, 60], [41, 48, 55, 64], [48, 55, 62, 64], [43, 50, 57, 59]], bells:[72, 76, 79, 81, 83, 88], beat:.62, tone:1200},
    2:{chords:[[38, 45, 53, 57], [34, 41, 50, 57], [41, 48, 53, 60], [36, 43, 52, 58]], bells:[62, 65, 69, 72, 74, 77], beat:.7, tone:760},
    3:{chords:[[40, 47, 54, 59], [36, 43, 52, 59], [43, 50, 54, 62], [38, 45, 54, 57]], bells:[71, 74, 76, 78, 83, 86], beat:.78, tone:1000}
  };
  class AudioSystem {
    constructor(save) { this.save = save; this.ctx = null; this.timer = null; this.theme = null; document.addEventListener('chemcore:settings', () => this.applyVolumes()); }
    get set() { return this.save.data.settings; }
    ensure() {
      if (this.ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      const c = this.ctx = new AC(), out = c.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 5; out.connect(c.destination);
      this.fx = c.createGain(); this.fx.connect(out); this.music = c.createGain(); this.music.connect(out);
      const len = c.sampleRate * 2.6 | 0, ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      this.verb = c.createConvolver(); this.verb.buffer = ir; const wet = c.createGain(); wet.gain.value = .5; this.verb.connect(wet); wet.connect(out);
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const n = this.noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      this.applyVolumes(); return true;
    }
    applyVolumes() { if (!this.ctx) return; const t = this.ctx.currentTime; this.fx.gain.setTargetAtTime(this.set.sound ? this.set.effectsVolume : 0, t, .05); this.music.gain.setTargetAtTime(this.set.music ? this.set.musicVolume * .8 : 0, t, .2); }
    resume() { if (this.ensure() && this.ctx.state === 'suspended') this.ctx.resume(); }

    tone(f, dur, {type = 'sine', vol = .15, to = 0, at = 0, attack = .005, verb = .2, bus = null, cut = 0} = {}) {
      const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      let node = o; if (cut) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; o.connect(l); node = l; }
      node.connect(g); g.connect(bus || this.fx); if (verb) { const s = c.createGain(); s.gain.value = verb; g.connect(s); s.connect(this.verb); } o.start(t); o.stop(t + dur + .05);
    }
    hiss(dur, {f = 1200, to = 0, q = 1, vol = .15, at = 0, type = 'bandpass', verb = .15} = {}) {
      const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(l); l.connect(g); g.connect(this.fx); if (verb) { const w = c.createGain(); w.gain.value = verb; g.connect(w); w.connect(this.verb); } s.start(t, Math.random()); s.stop(t + dur + .02);
    }
    sfx(name) {
      if (!this.set.sound || !this.ensure()) return; this.resume(); const T = (...a) => this.tone(...a), N = (...a) => this.hiss(...a), glass = (n, at = 0, v = .1) => { T(hz(n), .9, {vol:v, at, verb:.5}); T(hz(n) * 2.76, .35, {vol:v * .35, at, verb:.5}); };
      ({
        ui:() => T(660, .07, {vol:.05, verb:.1}), hover:() => T(900, .03, {vol:.02, verb:0}), open:() => { glass(64); glass(71, .07); }, tick:() => T(1300, .025, {vol:.035, verb:.05}),
        place:() => { T(300, .09, {type:'triangle', vol:.13, to:210}); N(.04, {f:2400, vol:.05}); },
        success:() => [64, 68, 71, 76].forEach((n, i) => glass(n, i * .085, .09)), error:() => { T(196, .3, {type:'triangle', vol:.14, to:147}); T(233, .3, {type:'triangle', vol:.07, to:175}); }, reveal:() => { glass(59); glass(66, .12); },
        jump:() => T(250, .13, {type:'triangle', vol:.09, to:430, verb:.05}), jump2:() => { T(360, .16, {type:'triangle', vol:.09, to:640}); N(.12, {f:1800, to:3600, vol:.035}); }, dash:() => N(.24, {f:500, to:3200, q:.8, vol:.16}),
        fire_electron:() => { T(980, .09, {type:'square', vol:.03, to:420, cut:2600}); T(1900, .05, {vol:.03, to:900}); }, fire_proton:() => T(300, .12, {type:'sawtooth', vol:.05, to:130, cut:1400}), fire_thermal:() => N(.14, {f:900, to:300, q:.7, vol:.12}),
        mode:() => { T(520, .06, {vol:.05}); T(780, .08, {vol:.05, at:.05}); }, hit:() => { T(150, .1, {type:'square', vol:.05, to:80, cut:900}); N(.06, {f:2000, vol:.06}); }, deny:() => T(120, .1, {type:'square', vol:.04, cut:600}),
        neutral:() => { glass(76, 0, .07); glass(83, .06, .05); }, break:() => N(.2, {f:1500, to:400, vol:.13}), foe:() => T(420, .12, {type:'triangle', vol:.05, to:210}),
        shield:() => glass(86, 0, .07), hurt:() => { T(180, .24, {type:'sawtooth', vol:.1, to:70, cut:900}); N(.1, {f:700, vol:.12}); }, down:() => T(300, .9, {type:'triangle', vol:.14, to:55}), splash:() => N(.4, {f:1400, to:300, q:.6, vol:.2}),
        jet:() => N(.35, {f:800, to:1600, vol:.05}), crumble:() => N(.3, {f:300, to:120, type:'lowpass', vol:.25}), element:() => { glass(81, 0, .07); glass(88, .08, .06); }, core:() => [57, 64, 69, 76, 81].forEach((n, i) => glass(n, i * .06, .08)), gate:() => { T(70, 1.1, {type:'sawtooth', vol:.07, to:46, cut:300}); N(.9, {f:260, vol:.07}); },
        boss:() => { T(55, 1.8, {type:'sawtooth', vol:.2, to:41, cut:420, verb:.6}); N(1.2, {f:180, vol:.14}); }, phase:() => { T(110, 1, {type:'sawtooth', vol:.12, to:220, cut:900, verb:.6}); glass(69, .1); }, slam:() => { T(80, .5, {vol:.3, to:32}); N(.3, {f:200, type:'lowpass', vol:.3}); }, victory:() => [52, 59, 64, 68, 71, 76, 83].forEach((n, i) => glass(n, i * .11, .1)),
        drop:() => T(900, .09, {vol:.07, to:1500, verb:.3}), pour:() => N(.18, {f:1100, to:1500, q:4, vol:.05}), clink:() => glass(91, 0, .05)
      }[name] || (() => {}))();
    }

    // Trilha: almofada de acordes + sinos esparsos, agendada com folga para não falhar.
    startMusic(theme = 0, tense = false) {
      if (this.theme === theme && this.tense === tense && this.timer) return;
      this.stopMusic(); if (!this.ensure()) return;
      this.theme = theme; this.tense = tense; this.step = 0; this.next = this.ctx.currentTime + .15;
      this.timer = setInterval(() => { if (!this.ctx || this.ctx.state !== 'running') { if (this.ctx) this.next = this.ctx.currentTime + .15; return; } while (this.next < this.ctx.currentTime + .5) { if (this.set.music && !document.hidden) this.bar(this.step, this.next - this.ctx.currentTime); this.step++; this.next += SCORE[theme].beat * (tense ? .62 : 1); } }, 140);
    }
    bar(step, at) {
      const s = SCORE[this.theme], chord = s.chords[Math.floor(step / 8) % s.chords.length], beat = s.beat * (this.tense ? .62 : 1);
      if (step % 8 === 0) chord.forEach((n, i) => { for (const d of [-.05, .05]) this.tone(hz(n + d), beat * 9.4, {type:i ? 'triangle' : 'sawtooth', vol:i ? .032 : .03, at, attack:beat * 2.6, verb:.5, bus:this.music, cut:i ? s.tone : 320}); });
      if (this.tense) { this.tone(hz(chord[0] - (step % 4 === 3 ? -5 : 0)), beat * .8, {type:'sawtooth', vol:.075, at, cut:300, verb:.05, bus:this.music}); if (step % 2) this.tone(hz(s.bells[step * 5 % 6] - 12), beat * .5, {type:'triangle', vol:.03, at, bus:this.music}); }
      if (Math.random() < (step % 2 ? .3 : .52)) { const n = s.bells[Math.floor(Math.random() * s.bells.length)]; this.tone(hz(n), 1.9, {vol:.03, at, verb:.9, bus:this.music}); this.tone(hz(n) * 3.01, .5, {vol:.007, at, verb:.7, bus:this.music}); }
    }
    stopMusic() { clearInterval(this.timer); this.timer = null; this.theme = null; }
  }
  C.AudioSystem = AudioSystem;
})();
