// =============================================================================
// engine/audio/sampled.js — Troca os sons sintetizados pelos gravados (CC0).
// Cada método original é "embrulhado": se a chave do sample existe, toca o
// arquivo; se não, chama o sintetizador antigo. Também adiciona sons novos
// (câmera, dinheiro, gritos, risadas, choro, multidão, brigas, trilhas).
//
// Mapa método → chave(s) do sounds/manifest.json:
//   jumpscare → jumpscare + scream      whisper → whisper (3D, em volta)
//   entityVoice → growl / creature_breath   crackle → fatia de fluor_flicker
//   fluorescentIgnite → fluor_on       bulbPop → bulb_pop    setHum → fluor_hum (loop)
//   doorOpen → door_creak (+metal_bang)   doorSlam → door_slam   knock → knock
//   _heartbeat → heartbeat   staticBurst/radio → radio_static   gunshot → gunshot
//   setDrone → suspense (loop)   setBed → drone/siren/…   remember → drama
// =============================================================================
const R = (a, b) => a + Math.random() * (b - a);

/** Envolve P[name] para tentar o sample antes do som sintetizado. */
function wrap(P, name, fn) {
  const orig = P[name];
  P[name] = function (...args) {
    if (!this.ready) return undefined;
    return fn.call(this, (...a) => orig.apply(this, a.length ? a : args), ...args);
  };
}

export function installSampleOverrides(Engine) {
  const P = Engine.prototype;

  // posição do ouvinte (para sons "em volta da cabeça")
  wrap(P, 'updateListener', function (orig, camera) {
    orig(camera);
    this._lp = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
  });

  wrap(P, 'jumpscare', function (orig) {
    const a = this.playSample('jumpscare', { gain: 1.1 });
    const b = this.playSample('scream', { gain: 0.75, delay: 0.04, rate: R(0.85, 1.05) });
    if (!a && !b) orig();
  });

  wrap(P, 'whisper', function (orig, intensity = 1) {
    const l = this._lp || { x: 0, y: 1.6, z: 0 };
    const a = Math.random() * Math.PI * 2;
    const pos = { x: l.x + Math.sin(a) * 1.3, y: l.y, z: l.z + Math.cos(a) * 1.3 };
    if (!this.playSample('whisper', { pos, ref: 1, gain: 0.55 * Math.min(1.4, intensity), rate: R(0.9, 1.05) })) orig();
  });

  wrap(P, 'entityVoice', function (orig, emitter, aggressive = false) {
    if (!emitter) return orig();
    const key = aggressive ? 'growl' : Math.random() < 0.6 ? 'creature_breath' : 'growl';
    if (!this.playSample(key, { out: emitter, gain: aggressive ? 0.9 : 0.5, rate: R(0.7, 0.95), duration: aggressive ? undefined : 2.5, lowpass: aggressive ? undefined : 2400 })) orig();
  });

  wrap(P, 'crackle', function (orig, pos, intensity = 1) {
    // "tique" de lâmpada fluorescente piscando: fatia curta do arquivo de flicker
    if (!this.playSample('fluor_flicker', { pos, ref: 2.2, offset: 'random', duration: R(0.12, 0.3), gain: 0.55 * intensity, rate: R(0.92, 1.08) })) orig();
  });

  wrap(P, 'fluorescentIgnite', function (orig) {
    if (!this.playSample('fluor_on', { duration: 2.6, gain: 0.45 })) orig();
  });

  wrap(P, 'bulbPop', function (orig, pos) {
    if (!this.playSample('bulb_pop', { pos, ref: 2.5, gain: 0.8, duration: 1.6 })) orig();
  });

  wrap(P, 'doorOpen', function (orig, pos, kind = 'wood') {
    if (kind !== 'wood' && kind !== 'metal' && kind !== 'door' && kind !== 'trapdoor') return orig();
    const ok = this.playSample('door_creak', { pos, ref: 2, gain: 0.7, rate: kind === 'metal' ? 0.7 : R(0.9, 1.1) });
    if (kind === 'metal') this.playSample('metal_bang', { pos, ref: 2, gain: 0.25, delay: 0.35, duration: 1.2 });
    if (!ok) orig();
  });

  wrap(P, 'doorSlam', function (orig, pos) {
    if (!this.playSample('door_slam', { pos, ref: 4, gain: 1, rate: R(0.8, 1) })) orig();
  });

  wrap(P, 'knock', function (orig, pos) {
    if (!this.playSample('knock', { pos, ref: 2.5, gain: 0.8, duration: 2.2 })) orig();
  });

  wrap(P, '_heartbeat', function (orig) {
    const bpm = this._heartRate || 80;
    if (!this.playSample('heartbeat', { gain: 0.35 + Math.min(0.5, (bpm - 80) / 140), rate: 0.9 + Math.min(0.3, (bpm - 80) / 300) })) orig();
  });

  wrap(P, 'staticBurst', function (orig) {
    if (!this.playSample('radio_static', { offset: 'random', duration: 0.35, gain: 0.35 })) orig();
  });

  wrap(P, 'radio', function (orig, pos, seconds = 2) {
    if (!this.playSample('radio_static', { pos, ref: 1.5, offset: 'random', duration: seconds, gain: 0.5 })) orig();
  });

  wrap(P, 'gunshot', function (orig, pos) {
    if (!this.playSample('gunshot', { pos, ref: 4, gain: 0.8, rate: R(0.9, 1.1) })) orig();
  });

  wrap(P, 'powerDown', function (orig) {
    orig();
    this.playSample('switch', { gain: 0.6, index: 1 });
  });

  wrap(P, 'remember', function (orig) {
    if (!this.playSample('drama', { duration: 7, gain: 0.5, fadeOut: 2 })) orig();
  });

  // zumbido das lâmpadas: loop gravado por cima de um resto do sintetizado
  wrap(P, 'setHum', function (orig, level) {
    if (!this.hasSample('fluor_hum')) return orig(level);
    orig(level * 0.35);
    if (!this._humLoop) this._humLoop = this.sampleLoop('fluor_hum', { gain: 0.42, out: this.amb });
    this._humLoop?.set(level);
  });

  // tensão: o drone sintetizado vira trilha de suspense gravada
  wrap(P, 'setDrone', function (orig, level) {
    if (!this.hasSample('suspense')) return orig(level);
    orig(level * 0.45);
    if (!this._tension) this._tension = this.sampleLoop('suspense', { gain: 0.5, out: this.tensionBus || this.amb });
    this._tension?.set(level, 0.6);
  });

  // ---------------------------------------------------------------------------
  // Sons novos
  // ---------------------------------------------------------------------------
  Object.assign(P, {
    /** Trilha de fundo do nível (drone/sirene/…); key null desliga. */
    setBed(key, gain = 0.35) {
      if (!this.ready) return;
      if (this._bed?.key === key) return this._bed.set(1, 1.5);
      this._bed?.stop(2.5);
      this._bed = key ? this.sampleLoop(key, { gain, out: this.amb }) : null;
      this._bed?.set(1, 2);
    },
    /** Começou uma perseguição. */
    chaseStart() {
      this.playSample('stinger', { gain: 0.6 });
      this.horrorHit?.(0.45);
    },
    /** Uma entidade percebeu você (antes de correr): grito/rosnado posicional. */
    entityNotice(pos) {
      // corte seco de tudo, depois rosnado + impacto (director.js)
      if (this.noticeCut) {
        this.noticeCut(pos);
        this.playSample('growl', { pos, ref: 4, gain: 0.9, rate: R(0.8, 0.95), delay: 0.32 });
      } else if (!this.playSample('growl', { pos, ref: 4, gain: 0.95, rate: R(0.8, 0.95) })) this.jumpscare?.();
    },
    /** Uma entidade caçando chegou perto: respiração/rosnado bem perto. */
    entityClose(pos) {
      this.playSample('creature_breath', { pos, ref: 3, gain: 0.85, rate: R(0.9, 1.05) });
    },
    shutter() {
      if (!this.playSample('camera_shutter', { gain: 0.8 })) this.uiClick?.();
    },
    recStart() {
      this.playSample('camcorder', { gain: 0.6 });
    },
    recStop() {
      this.playSample('tape_rewind', { gain: 0.35, duration: 0.9 });
    },
    coins() {
      if (!this.playSample('coins', { gain: 0.7, duration: 2 })) this.pickup?.();
    },
    scream(pos, far = false) {
      return this.playSample(far ? 'scream_far' : 'scream', { pos, ref: far ? 6 : 2.5, gain: far ? 0.5 : 0.9, rate: R(0.85, 1.1), lowpass: far ? 1800 : undefined });
    },
    laugh(pos) {
      return this.playSample('creepy_laugh', { pos, ref: 3, gain: 0.6, rate: R(0.85, 1.05) });
    },
    cry(pos) {
      return this.playSample('crying', { pos, ref: 2, gain: 0.5 });
    },
    metalBang(pos) {
      return this.playSample('metal_bang', { pos, ref: 6, gain: 0.7, lowpass: 2500, rate: R(0.7, 1) });
    },
    punch(pos) {
      this.playSample('punch', { pos, ref: 2, gain: 0.8 });
    },
    grunt(pos) {
      this.playSample('grunt', { pos, ref: 2, gain: 0.6, rate: R(0.9, 1.2) });
    },
    mumble(pos) {
      return this.playSample('mumble', { pos, ref: 2, gain: 0.45, rate: R(0.9, 1.15) });
    },
    /** Murmúrio de uma comunidade (loop posicional). */
    crowdLoop(pos) {
      if (!this.hasSample('crowd')) return null;
      const out = this.createEmitter(pos.x, 1.4, pos.z, 3, 1.4);
      const l = this.sampleLoop('crowd', { out, gain: 0.5 });
      if (!l) return null;
      l.set(1, 1);
      const stop = l.stop;
      l.stop = (f = 0.5) => {
        stop(f);
        setTimeout(() => out.disconnect(), f * 1000 + 200);
      };
      return l;
    },
    // ---- Jerry (Entidade 7) e Seguidores — game/jerry/ ------------------------
    jerrySquawk(pos) {
      return this.playSample('jerry_squawk', { pos, ref: 3, gain: 0.75, rate: R(1.0, 1.3) });
    },
    wingFlap(pos) {
      return this.playSample('jerry_wings', { pos, ref: 2, gain: 0.55, rate: R(0.9, 1.2) });
    },
    paper(pos) {
      return this.playSample('paper', { pos, ref: 1.5, gain: 0.45, rate: R(0.9, 1.15), duration: 1.6 });
    },
    /** Cântico da Sala do Jerry (loop posicional). */
    jerryChant(pos) {
      if (!this.hasSample('jerry_chant')) return null;
      const out = this.createEmitter(pos.x, 1.4, pos.z, 3, 1.2);
      const l = this.sampleLoop('jerry_chant', { out, gain: 0.4 });
      if (!l) return null;
      l.set(1, 1);
      const stop = l.stop;
      l.stop = (f = 0.5) => {
        stop(f);
        setTimeout(() => out.disconnect(), f * 1000 + 200);
      };
      return l;
    },
    /** Toca qualquer chave (teste pelo console). */
    test(key) {
      return !!this.playSample(key, { gain: 0.9 });
    },
  });
}
