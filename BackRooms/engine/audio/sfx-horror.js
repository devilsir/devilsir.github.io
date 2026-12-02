// =============================================================================
// engine/audio/sfx-horror.js — sons novos (gravados, CC0) com reserva sintetizada:
//   pulo/aterrissagem, queda em buraco (vento, grito), defesas (servo, rajada,
//   canos girando, lança-chamas em loop), móveis quebrando, ataques de entidade
//   (mordida, carne), dor da entidade, sustos "pesados" (impacto + sub-grave),
//   zumbido no ouvido e trilhas longas por streaming (stream_* do manifest:
//   não são decodificadas na memória — tocam por <audio>).
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================
const R = (a, b) => a + Math.random() * (b - a);

export class AudioHorrorSfx {
  // ---------------------------------------------------------------------------
  // Trilhas longas por streaming
  // ---------------------------------------------------------------------------
  /**
   * Loop de uma trilha longa (chave stream_*): um <audio> ligado ao Web Audio.
   * @returns {{set(v,tau?), stop(fade?), key}|null}
   */
  streamLoop(key, { gain = 0.5, out } = {}) {
    if (!this.ready) return null;
    const files = this.sampleManifest?.[key];
    if (!files?.length) return null;
    this._streamPick ||= new Map();
    let i = Math.floor(Math.random() * files.length);
    if (files.length > 1 && i === this._streamPick.get(key)) i = (i + 1) % files.length;
    this._streamPick.set(key, i);
    const el = new Audio(`sounds/${files[i]}`);
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    const src = this.ctx.createMediaElementSource(el);
    const g = this._gain(0.0001);
    src.connect(g).connect(out || this.music || this.amb);
    el.addEventListener('loadedmetadata', () => {
      if (el.duration > 20) el.currentTime = Math.random() * el.duration * 0.6;
    });
    el.play().catch(() => {});
    const ctx = this.ctx;
    let dead = false;
    return {
      key,
      set: (v, tau = 1) => !dead && g.gain.setTargetAtTime(Math.max(0.0001, v * gain), ctx.currentTime, tau),
      stop: (fade = 2) => {
        if (dead) return;
        dead = true;
        g.gain.cancelScheduledValues(ctx.currentTime);
        g.gain.setTargetAtTime(0.0001, ctx.currentTime, fade / 3);
        setTimeout(() => {
          el.pause();
          el.src = '';
          src.disconnect();
          g.disconnect();
        }, fade * 1000 + 200);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Jogador: pulo, aterrissagem, queda
  // ---------------------------------------------------------------------------
  jump() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._noiseHit(this.sfx, t, { freq: 700, q: 0.8, peak: 0.12, attack: 0.03, release: 0.12 }); // roupa / fôlego
  }
  /** Aterrissou: força 0..1 (altura da queda). */
  land(force = 0.5) {
    if (!this.ready) return;
    if (!this.playSample('land', { gain: 0.35 + force * 0.5, rate: R(0.9, 1.05) - force * 0.1 })) {
      const t = this.ctx.currentTime;
      this._tone(this.sfx, t, { freq: 90, to: 40, peak: 0.4 * force + 0.1, release: 0.12 });
    }
    if (force > 0.7) this.playSample('body_fall', { gain: 0.6 * force });
  }
  /** Começou a cair num buraco: vento subindo (loop) — retorna o loop. */
  fallStart(deep = true) {
    this.playSample('deep_whoosh', { gain: 0.9 });
    const l = this.sampleLoop('fall_wind', { gain: deep ? 0.9 : 0.6, out: this.sfx });
    l?.set(1, deep ? 1.2 : 0.4);
    return l;
  }
  /** Bateu no chão lá embaixo (sobreviveu). */
  fallImpact(force = 1) {
    this.playSample('body_fall', { gain: 1 });
    this.playSample('horror_hit', { gain: 0.35 * force, duration: 2.5, fadeOut: 1 });
    this.impact?.();
  }
  /** Alguém caindo num buraco (posicional). */
  fallScream(pos) {
    return this.playSample('fall_scream', { pos, ref: 3, gain: 0.8, offset: 'random', duration: 2.5, fadeOut: 1.2 });
  }

  // ---------------------------------------------------------------------------
  // Defesas
  // ---------------------------------------------------------------------------
  servo(pos, gain = 0.6) {
    if (!this.playSample('servo', { pos, ref: 1.5, gain, rate: R(0.9, 1.15), duration: 1 })) {
      const t = this.ctx?.currentTime;
      if (t !== undefined) this._tone(this._out(pos, 1.5), t, { type: 'sawtooth', freq: 180, to: 260, peak: 0.05 * gain, attack: 0.05, release: 0.3 });
    }
  }
  /** Travou num alvo: bipe duplo. */
  turretLock(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 2);
    const t = this.ctx.currentTime;
    this._tone(out, t, { type: 'square', freq: 1320, peak: 0.07, attack: 0.002, release: 0.07 });
    this._tone(out, t + 0.12, { type: 'square', freq: 1760, peak: 0.07, attack: 0.002, release: 0.1 });
  }
  /** Motor dos canos embalando. */
  barrelSpin(pos) {
    if (!this.ready) return;
    const out = this._out(pos, 2);
    const t = this.ctx.currentTime;
    this._tone(out, t, { type: 'sawtooth', freq: 90, to: 420, peak: 0.08, attack: 0.25, release: 0.15 });
    this._noiseHit(out, t, { freq: 2400, q: 3, peak: 0.06, attack: 0.25, release: 0.1 });
  }
  /** Um tiro da rajada; o primeiro dispara a gravação da rajada inteira. */
  turretShot(pos, first) {
    if (first && this.playSample('mg_burst', { pos, ref: 4, gain: 0.75, duration: 0.5, fadeOut: 0.1, rate: R(0.95, 1.08) })) return;
    if (!first && this.hasSample('mg_burst')) return; // a gravação já cobre a rajada
    this.gunshot(pos);
  }
  /** Lança-chamas: ignição + loop enquanto dispara (retorna o handle com stop). */
  flameStart(pos) {
    if (!this.hasSample('flame_loop')) return null;
    this.playSample('flame_ignite', { pos, ref: 2.5, gain: 0.7, duration: 0.8 });
    return this.playSample('flame_loop', { pos, ref: 2.5, gain: 0.8, loop: true, offset: 'random', fadeIn: 0.15 });
  }
  /** Bico superaquecido esfriando: chiado. */
  flameStop(pos) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this._noiseHit(this._out(pos, 2), t, { type: 'highpass', freq: 3000, peak: 0.12, attack: 0.05, release: 1.4 });
  }

  // ---------------------------------------------------------------------------
  // Entidades
  // ---------------------------------------------------------------------------
  /** Mordida/golpe da entidade num NPC, amigo ou peça. */
  entityAttack(pos, kind) {
    if (kind === 'piece') return this.bash?.(pos);
    this.playSample('monster_attack', { pos, ref: 3, gain: 0.9, rate: R(0.85, 1.05) });
    this.playSample('flesh_hit', { pos, ref: 2, gain: 0.8, delay: 0.08 });
  }
  fleshHit(pos) {
    this.playSample('flesh_hit', { pos, ref: 2, gain: 0.7, rate: R(0.85, 1.1) });
  }
  /** A entidade levou um tiro/queimadura: guincho de dor. */
  entityPain(emitter) {
    if (!emitter) return;
    if (!this.playSample('screech', { out: emitter, gain: 0.7, rate: R(1.0, 1.25), duration: 1.4, fadeOut: 0.5 })) this.entityVoice?.(emitter, true);
  }
  /** Móvel rachando com as pancadas. */
  furnitureCrack(pos) {
    if (!this.playSample('wood_crack', { pos, ref: 2.5, gain: 0.7, offset: 'random', duration: 0.6, rate: R(0.85, 1.1) })) this.bash?.(pos);
    this.bash?.(pos);
  }
  /** Móvel arrebentado. */
  furnitureBreak(pos) {
    if (!this.playSample('furniture_break', { pos, ref: 3.5, gain: 0.95 })) this.breakPiece?.(pos);
  }

  // ---------------------------------------------------------------------------
  // Sustos
  // ---------------------------------------------------------------------------
  /** Impacto cinematográfico (sem o grito): para revelações e eventos. */
  horrorHit(gain = 0.7, pos = null) {
    const a = this.playSample('horror_hit', { pos, ref: 4, gain, duration: 4, fadeOut: 1.5 });
    this.playSample('sub_drop', { gain: gain * 0.8 });
    return !!a;
  }
  /** Ferroada curta de suspense (cordas, piano dissonante). */
  sting(gain = 0.55) {
    return !!this.playSample('horror_sting', { gain, duration: 5, fadeOut: 2 });
  }
  /** Zumbido no ouvido depois de um susto (some sozinho). */
  tinnitus(seconds = 5, gain = 0.18) {
    return !!this.playSample('tinnitus', { gain, duration: seconds, fadeIn: 0.05, fadeOut: seconds * 0.7 });
  }
  /** Rosnado demoníaco grave (posicional). */
  demonGrowl(pos, gain = 0.8) {
    return !!this.playSample('demon_growl', { pos, ref: 4, gain, rate: R(0.75, 0.95) });
  }
  /** Enxame de sussurros em volta da cabeça. */
  whisperSwarm(gain = 0.4) {
    const l = this._lp || { x: 0, y: 1.6, z: 0 };
    const a = Math.random() * Math.PI * 2;
    return !!this.playSample('whisper_swarm', { pos: { x: l.x + Math.sin(a) * 1.5, y: l.y, z: l.z + Math.cos(a) * 1.5 }, ref: 1.2, gain, duration: 6, fadeOut: 2 });
  }
  /** Ronco grave distante (o prédio "respira"). */
  rumble(gain = 0.5) {
    return !!this.playSample('rumble', { gain, lowpass: 400, duration: 7, fadeIn: 1.5, fadeOut: 3 });
  }
  /** Pancada metálica longe, com muito eco. */
  distantClang(pos, gain = 0.5) {
    return !!this.playSample('distant_clang', { pos, ref: 8, gain, lowpass: 2200, offset: 'random', duration: 4, fadeOut: 1.5 });
  }
}
