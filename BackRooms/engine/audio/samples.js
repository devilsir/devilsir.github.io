// =============================================================================
// engine/audio/samples.js — Sons gravados (CC0, pasta sounds/).
// Lê sounds/manifest.json ({ chave: [arquivos…] }), decodifica tudo em
// AudioBuffers em segundo plano e oferece playSample()/sampleLoop().
// Enquanto um som não carregou (ou se faltar), quem chama recebe null e cai
// no som sintetizado original — o jogo nunca fica mudo.
// =============================================================================

const BASE = 'sounds/';

export class AudioSamples {
  /** Começa a carregar o banco (chamado por init()). */
  loadSamples() {
    if (this._sampleLoad) return this._sampleLoad;
    this.samples = new Map(); // chave → AudioBuffer[]
    this._lastPick = new Map();
    this._sampleLoad = fetch(`${BASE}manifest.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((manifest) => {
        this.sampleManifest = manifest;
        const jobs = [];
        for (const [key, files] of Object.entries(manifest)) {
          if (key.startsWith('stream_')) continue; // trilhas longas: streaming (sfx-horror.js)
          for (const f of files) {
            jobs.push(
              fetch(BASE + f)
                .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(f))))
                .then((buf) => this.ctx.decodeAudioData(buf))
                .then((ab) => {
                  if (!this.samples.has(key)) this.samples.set(key, []);
                  this.samples.get(key).push(ab);
                })
                .catch(() => {})
            );
          }
        }
        return Promise.all(jobs);
      })
      .catch(() => {});
    return this._sampleLoad;
  }

  hasSample(key) {
    return !!this.samples?.get(key)?.length;
  }

  /** Lista as chaves carregadas (usado pelo console do modo criativo). */
  sampleKeys() {
    return this.samples ? [...this.samples.keys()].sort() : [];
  }

  /** Sorteia um buffer da chave, evitando repetir o último. */
  _pickSample(key, index) {
    const list = this.samples?.get(key);
    if (!list?.length) return null;
    if (index !== undefined) return list[index % list.length];
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === this._lastPick.get(key)) i = (i + 1) % list.length;
    this._lastPick.set(key, i);
    return list[i];
  }

  /**
   * Toca um som gravado.
   * @param {string} key  chave do manifest
   * @param {object} o
   *  pos {x,y,z} posicional | out (nó de saída) | gain | rate | delay (s)
   *  offset (s, ou 'random') | duration (s) | fadeIn | fadeOut | lowpass (Hz)
   *  ref (distância de referência do emissor) | index (arquivo fixo)
   * @returns {{src, gain, stop(fade?)}|null}
   */
  playSample(key, o = {}) {
    if (!this.ready) return null;
    const buf = this._pickSample(key, o.index);
    if (!buf) return null;
    const ctx = this.ctx;
    const t = ctx.currentTime + (o.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = o.rate ?? 1;
    src.loop = !!o.loop;
    const g = ctx.createGain();
    const peak = o.gain ?? 1;
    let node = src;
    if (o.lowpass) {
      const lp = this._filter('lowpass', o.lowpass, 0.7);
      node.connect(lp);
      node = lp;
    }
    node.connect(g);
    const out = o.out || (o.pos ? this._out(o.pos, o.ref ?? 2) : this.sfx);
    g.connect(out);
    let offset = o.offset === 'random' ? Math.random() * Math.max(0, buf.duration - (o.duration || 0.5)) : o.offset || 0;
    offset = Math.min(offset, Math.max(0, buf.duration - 0.05));
    const dur = o.duration ? Math.min(o.duration, buf.duration - offset) : undefined;
    const fi = o.fadeIn ?? (offset > 0 ? 0.01 : 0);
    if (fi > 0) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + fi);
    } else g.gain.setValueAtTime(peak, t);
    if (dur !== undefined) {
      const fo = Math.min(o.fadeOut ?? 0.06, dur / 2);
      g.gain.setValueAtTime(peak, t + dur - fo);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      src.start(t, offset, dur + 0.02);
    } else src.start(t, offset);
    const handle = {
      src,
      gain: g,
      buffer: buf,
      stop: (fade = 0.3) => {
        const n = ctx.currentTime;
        g.gain.cancelScheduledValues(n);
        g.gain.setValueAtTime(g.gain.value, n);
        g.gain.linearRampToValueAtTime(0.0001, n + fade);
        try {
          src.stop(n + fade + 0.05);
        } catch (e) {
          /* já parado */
        }
      },
    };
    src.onended = () => {
      g.disconnect();
      if (o.pos && out !== this.sfx) out.disconnect();
    };
    return handle;
  }

  /**
   * Loop contínuo com volume controlável (zumbidos, trilhas, multidão).
   * @returns {{set(v, tau?), stop(fade?)}|null}
   */
  sampleLoop(key, o = {}) {
    const h = this.playSample(key, { ...o, loop: true, gain: 0.0001, fadeIn: 0, offset: o.offset ?? 'random', duration: undefined });
    if (!h) return null;
    h.src.loopStart = 0;
    h.src.loopEnd = h.buffer.duration;
    const base = o.gain ?? 1;
    const ctx = this.ctx;
    return {
      key,
      handle: h,
      set: (v, tau = 0.25) => h.gain.gain.setTargetAtTime(Math.max(0.0001, v * base), ctx.currentTime, tau),
      stop: (fade = 1) => h.stop(fade),
    };
  }
}
