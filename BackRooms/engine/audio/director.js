// =============================================================================
// engine/audio/director.js — "diretor de sonoplastia": decide QUANDO cada coisa
// toca, para o medo funcionar (contraste entre silêncio e som).
//
//   Barramentos: amb (ambiente/trilha de fundo) e música passam por `duck`
//   (abaixa tudo de uma vez) e o mix final passa por `muffle` (passa-baixa:
//   abafado quando você está escondido, caindo ou morrendo).
//
//   Ciclo da exploração (tick):
//     calmo → (2–4 min) → TRILHA de pavor entra devagar (stream_dread /
//     stream_unease / stream_metal) por 45–80 s → sai → SILÊNCIO ESTRATÉGICO
//     (zumbido e fundo caem para ~25% por 12–25 s) → às vezes um som isolado
//     no fim do silêncio (pancada metálica longe, ronco, sussurros) → calmo.
//   Perigo:
//     - entidade perto (sem perseguição): a trilha sai e o fundo afina
//       (deixa ouvir os passos dela);
//     - ela te percebe: corte seco de TUDO (0,35 s) → rosnado + impacto grave;
//     - perseguição: impacto + trilha de perseguição; ao escapar, alívio
//       (ferroada de piano baixinha) e o fundo volta devagar;
//     - sanidade baixa: sussurros em enxame e caixinha de música bem longe.
//   Morte (jumpscare): silêncio total por um instante, depois tudo de uma vez,
//   e o zumbido no ouvido fica.
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================

const SCORE = { lobby: 'stream_dread', office: 'stream_unease', hotel: 'stream_unease', fun: 'stream_musicbox', warehouse: 'stream_metal', pipes: 'stream_metal', substation: 'stream_metal', archives: 'stream_dread', suburbs: 'stream_unease', poolrooms: 'stream_piano', ocean: 'stream_dread', caves: 'stream_dread', wheat: 'stream_unease', city: 'stream_unease', mall: 'stream_unease' };

export class AudioDirector {
  /** Monta os barramentos (chamado no fim de init()). */
  _initDirector() {
    const ctx = this.ctx;
    this.duck = this._gain(1);
    this.music = this._gain(1);
    this.music.connect(this.duck);
    // ambiente e zumbido passam pelo duck
    this.amb.disconnect();
    this.amb.connect(this.duck);
    this.ambSend = this._gain(0.35);
    this.amb.connect(this.ambSend).connect(this.reverb);
    this.ambVol = this._gain(1); // volume de ambiente/música das Opções
    this.humGain.disconnect();
    this.humGain.connect(this.duck);
    this.speechAmb = this._gain(1); // abaixam enquanto alguém fala (duckForSpeech)
    this.speechSfx = this._gain(1);
    this.duck.connect(this.speechAmb).connect(this.ambVol).connect(this.master);
    this.sfx.disconnect();
    this.sfx.connect(this.speechSfx);
    this.speechSfx.connect(this.master);
    this.speechSfx.connect(this.reverb);
    // tensão por proximidade (não abaixa quando a entidade chega perto)
    this.tensionBus = this._gain(1);
    this.tensionBus.connect(this.master);
    // abafador no mix final (master → muffle → compressor)
    this.muffle = this._filter('lowpass', 20000, 0.5);
    const comp = this.comp;
    if (comp) {
      this.master.disconnect();
      this.master.connect(this.muffle).connect(comp);
    }
    this.dir = { phase: 'calm', t: 90 + Math.random() * 60, score: null, silenceT: 0, cue: null, lastChase: false, escapeT: 0, near: false, sanT: 20, muffle: 20000, duck: 1, duckHold: 0, biome: null };
    void ctx;
  }

  /** Abaixa ambiente/trilha para v (0..1) por `hold` segundos. */
  duckTo(v, hold = 0, tau = 0.08) {
    if (!this.ready || !this.duck) return;
    this.duck.gain.cancelScheduledValues(this.ctx.currentTime);
    this.duck.gain.setTargetAtTime(Math.max(0.0001, v), this.ctx.currentTime, tau);
    this.dir.duckHold = hold;
    this.dir.duck = v;
  }
  /** Alguém vai falar por `seconds`: ambiente e efeitos dão espaço e voltam depois. */
  duckForSpeech(seconds, amb = 0.42, sfx = 0.6) {
    if (!this.ready || !this.speechAmb) return;
    const t = this.ctx.currentTime;
    for (const [node, v] of [[this.speechAmb, amb], [this.speechSfx, sfx]]) {
      node.gain.cancelScheduledValues(t);
      if (seconds > 0) node.gain.setTargetAtTime(v, t, 0.06);
      node.gain.setTargetAtTime(1, t + Math.max(0, seconds), 0.3);
    }
  }
  /** Abafa o mix inteiro (Hz; 20000 = normal). */
  setMuffle(hz, tau = 0.25) {
    if (!this.ready || !this.muffle) return;
    this.muffle.frequency.setTargetAtTime(hz, this.ctx.currentTime, tau);
    this.dir.muffle = hz;
  }

  _scoreStart(key, level = 1) {
    const d = this.dir;
    if (d.score?.key === key) return d.score.set(level, 6);
    d.score?.stop(6);
    d.score = this.streamLoop(key, { gain: 0.38 });
    d.score?.set(level, 8);
  }
  _scoreStop(fade = 5) {
    this.dir.score?.stop(fade);
    this.dir.score = null;
  }

  /** Biome novo: zera o ciclo (a trilha não atravessa a troca de nível). */
  directorBiome(id) {
    if (!this.ready || !this.dir) return;
    const d = this.dir;
    if (d.biome === id) return;
    d.biome = id;
    this._scoreStop(2);
    d.phase = 'calm';
    d.t = 50 + Math.random() * 60;
  }

  /**
   * Chamado todo frame pelo loop.
   * @param {object} s {dt, minDist, chasing, alert, hidden, sanity, safe, falling, biome}
   */
  directorTick(s) {
    if (!this.ready || !this.dir) return;
    const d = this.dir;
    const dt = s.dt;
    if (s.biome) this.directorBiome(s.biome);
    // abafado: escondido (dentro do armário) ou caindo
    const wantMuffle = s.falling ? 700 : s.hidden ? 1100 : 20000;
    if (Math.abs(wantMuffle - d.muffle) > 1) this.setMuffle(wantMuffle, s.hidden ? 0.35 : 0.15);

    if (d.duckHold > 0) {
      d.duckHold -= dt;
      if (d.duckHold <= 0) this.duckTo(d.phase === 'silence' ? 0.25 : 1, 0, 0.6);
      return;
    }
    // ---- perseguição
    if (s.chasing && !d.lastChase) {
      this._scoreStop(0.8);
      d.phase = 'chase';
    }
    if (!s.chasing && d.lastChase) d.escapeT = 6;
    d.lastChase = s.chasing;
    if (d.phase === 'chase') {
      if (s.chasing) return;
      d.escapeT -= dt;
      if (d.escapeT <= 0) {
        // escapou: alívio curto e volta ao calmo (com um silêncio antes)
        this.sting(0.25);
        this._enterSilence(8 + Math.random() * 6);
      }
      return;
    }
    // ---- entidade por perto: tira a trilha, afina o fundo (ouvir os passos dela)
    const near = s.minDist < 16 && !s.safe;
    if (near !== d.near) {
      d.near = near;
      if (near) {
        if (d.score) this._scoreStop(3);
        this.duckTo(0.55, 0, 1.2);
      } else this.duckTo(d.phase === 'silence' ? 0.25 : 1, 0, 2);
    }
    // ---- sanidade baixa
    d.sanT -= dt;
    if (s.sanity < 0.35 && d.sanT <= 0) {
      d.sanT = 14 + Math.random() * 18 + s.sanity * 30;
      if (Math.random() < 0.6) this.whisperSwarm(0.25 + (0.35 - s.sanity));
      else if (!d.score) this._scoreStart('stream_musicbox', 0.35);
    }
    if (near || s.safe) return;
    // ---- ciclo calmo → trilha → silêncio
    d.t -= dt;
    if (d.phase === 'calm' && d.t <= 0) {
      const key = SCORE[s.biome] || 'stream_dread';
      this._scoreStart(key, 1);
      d.phase = 'score';
      d.t = 45 + Math.random() * 35;
    } else if (d.phase === 'score' && d.t <= 0) {
      this._scoreStop(10);
      this._enterSilence(12 + Math.random() * 13);
    } else if (d.phase === 'silence') {
      if (d.cue && d.t <= d.cue.at) {
        d.cue.fn();
        d.cue = null;
      }
      if (d.t <= 0) {
        d.phase = 'calm';
        d.t = 110 + Math.random() * 100;
        this.duckTo(1, 0, 3);
      }
    }
  }

  /** Silêncio estratégico: o fundo cai e, às vezes, um som isolado quebra o silêncio. */
  _enterSilence(seconds) {
    const d = this.dir;
    d.phase = 'silence';
    d.t = seconds;
    this.duckTo(0.25, 0, 2.5);
    const l = this._lp || { x: 0, y: 1.6, z: 0 };
    const far = () => {
      const a = Math.random() * Math.PI * 2;
      return { x: l.x + Math.sin(a) * 18, y: 1.5, z: l.z + Math.cos(a) * 18 };
    };
    const r = Math.random();
    d.cue =
      r < 0.3
        ? { at: seconds * 0.25, fn: () => this.distantClang(far(), 0.55) }
        : r < 0.5
          ? { at: seconds * 0.3, fn: () => this.rumble(0.55) }
          : r < 0.65
            ? { at: seconds * 0.35, fn: () => this.whisperSwarm(0.3) }
            : r < 0.75
              ? { at: seconds * 0.3, fn: () => this.demonGrowl(far(), 0.35) }
              : null;
  }

  /** Uma entidade percebeu você: corte seco e depois o impacto. */
  noticeCut(pos) {
    if (!this.ready || !this.dir) return;
    this._scoreStop(0.3);
    this.duckTo(0.02, 0.45, 0.02);
    const tb = this.tensionBus.gain;
    const n = this.ctx.currentTime;
    tb.cancelScheduledValues(n);
    tb.setTargetAtTime(0.0001, n, 0.02);
    tb.setTargetAtTime(1, n + 0.45, 0.3);
    this.setMuffle(20000, 0.05);
    setTimeout(() => {
      this.horrorHit(0.55, null);
      this.demonGrowl(pos, 0.9);
    }, 320);
  }

  /** Susto final (morte): silêncio total → tudo → zumbido no ouvido. */
  deathScare() {
    if (!this.ready) return false;
    this._scoreStop(0.1);
    this.duckTo(0.0001, 3, 0.01);
    this.setMuffle(20000, 0.02);
    const ok = this.hasSample('jumpscare_hard');
    setTimeout(() => {
      this.playSample('jumpscare_hard', { gain: 1.15 });
      this.playSample('scream', { gain: 0.7, delay: 0.05, rate: R2() });
      this.horrorHit(0.9);
      setTimeout(() => this.tinnitus(7, 0.16), 1400);
      setTimeout(() => this.setMuffle(900, 1.5), 1200);
    }, 180);
    return ok;
  }
}

const R2 = () => 0.85 + Math.random() * 0.2;
