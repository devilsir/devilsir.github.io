// =============================================================================
// engine/audio/spatial.js — ouvinte 3D e emissores posicionais (HRTF), zumbidos em loop
// Mixin: métodos copiados para o protótipo de AudioEngine (ver engine/audio/engine.js).
// =============================================================================


export class AudioSpatial {
  updateListener(camera) {
    if (!this.ready) return;
    const l = this.ctx.listener;
    const p = camera.position;
    const e = camera.matrixWorld.elements;
    const f = [-e[8], -e[9], -e[10]];
    const u = [e[4], e[5], e[6]];
    if (l.positionX) {
      l.positionX.value = p.x;
      l.positionY.value = p.y;
      l.positionZ.value = p.z;
      l.forwardX.value = f[0];
      l.forwardY.value = f[1];
      l.forwardZ.value = f[2];
      l.upX.value = u[0];
      l.upY.value = u[1];
      l.upZ.value = u[2];
    } else {
      l.setPosition(p.x, p.y, p.z);
      l.setOrientation(...f, ...u);
    }
  }

  // ---------------------------------------------------------------------------
  // Emissores posicionais
  // ---------------------------------------------------------------------------
  createEmitter(x, y, z, ref = 1.5, rolloff = 1.3, bus = this.sfx) {
    if (!this.ready) return null;
    const p = this.ctx.createPanner();
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = ref;
    p.maxDistance = 60;
    p.rolloffFactor = rolloff;
    this.setEmitterPosition(p, x, y, z);
    p.connect(bus);
    return p;
  }
  setEmitterPosition(p, x, y, z) {
    if (!p) return;
    if (p.positionX) {
      p.positionX.value = x;
      p.positionY.value = y;
      p.positionZ.value = z;
    } else p.setPosition(x, y, z);
  }
  _out(pos, ref = 1.5) {
    return pos ? this.createEmitter(pos.x, pos.y ?? 1.5, pos.z, ref) : this.sfx;
  }

  /** Zumbido contínuo posicional (paredes instáveis, anomalias). Retorna {gain, stop}. */
  loopEmitter(pos, { freq = 110, gain = 0.15, type = 'sine', buzz = true } = {}) {
    if (!this.ready) return null;
    const out = this.createEmitter(pos.x, pos.y ?? 1.5, pos.z, 1.2, 1.6);
    const g = this._gain(0);
    g.connect(out);
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const o2 = this.ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 1.5 + 3;
    o.connect(this._gain(0.6)).connect(g);
    o2.connect(this._gain(0.3)).connect(g);
    const nodes = [o, o2];
    if (buzz) {
      const s = this._src(true);
      s.connect(this._filter('bandpass', freq * 8, 12)).connect(this._gain(0.5)).connect(g);
      nodes.push(s);
    }
    nodes.forEach((n) => n.start());
    return {
      gain: g,
      set: (v) => g.gain.setTargetAtTime(v * gain, this.ctx.currentTime, 0.1),
      stop: () => {
        nodes.forEach((n) => n.stop());
        out.disconnect();
      },
    };
  }
}
