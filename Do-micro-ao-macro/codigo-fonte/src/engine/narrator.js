// Narração das legendas (voz Antonio). Os MP3 e os tempos vêm de narracao/gerar.py.
import NARRACAO from '../data/narracao.json';

const PREF_KEY = 'escala-narracao';
const DELAY = 0.35; // espera a escala assentar: ao rolar depressa, só a última legenda é dita

export class Narrator {
  constructor(audio) {
    this.audio = audio;
    this.enabled = true;
    try { this.enabled = localStorage.getItem(PREF_KEY) !== '0'; } catch { /* armazenamento bloqueado */ }
    this.unlocked = false; // o navegador só libera som depois de um gesto
    this.cache = new Map();
    this.cur = null;
    this.lastDone = null;
    this.out = null;

    const unlock = () => {
      if (!this.enabled) return;
      this.unlocked = true;
      this._ensureOutput();
    };
    ['pointerup', 'click', 'keydown'].forEach(t => window.addEventListener(t, unlock, { capture: true }));
    document.addEventListener('visibilitychange', () => {
      const ctx = this.audio.ctx;
      if (ctx) document.hidden ? ctx.suspend() : ctx.resume();
    });
  }

  // Mesmo tratamento da voz no poema da marcha: mais corpo nos graves e um pouco de sala.
  _ensureOutput() {
    this.audio.init();
    const ctx = this.audio.ctx;
    if (!ctx) return false;
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    if (this.out) return true;

    const voice = ctx.createGain();
    voice.gain.value = 1.15;
    const body = ctx.createBiquadFilter();
    body.type = 'lowshelf';
    body.frequency.value = 190;
    body.gain.value = 3.5;

    const len = Math.floor(ctx.sampleRate * 3.6);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = 0.2;

    voice.connect(body);
    body.connect(ctx.destination);
    body.connect(room);
    room.connect(wet);
    wet.connect(ctx.destination);
    this.out = voice;
    return true;
  }

  _load(key) {
    if (!this.cache.has(key)) {
      const p = fetch(`./narracao/${key}.mp3?v=${NARRACAO.versao}`)
        .then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.arrayBuffer();
        })
        .then(b => this.audio.ctx.decodeAudioData(b));
      p.catch(() => this.cache.delete(key));
      this.cache.set(key, p);
    }
    return this.cache.get(key);
  }

  // Diz a legenda. `next` é baixada antes, para a próxima escala começar sem atraso.
  async say(key, next) {
    this.stop();
    if (!this.enabled || !this.unlocked || !NARRACAO.falas[key] || !this._ensureOutput()) return;
    const cur = { key, words: NARRACAO.falas[key][1], end: NARRACAO.falas[key][0], offset: 0, startedAt: 0, src: null, buf: null, paused: false };
    this.cur = cur;
    await new Promise(r => setTimeout(r, DELAY * 1000));
    if (this.cur !== cur) return;
    try {
      const buf = await this._load(key);
      if (this.cur !== cur) return;
      cur.buf = buf;
      if (!cur.paused) this._start(cur);
      if (next && NARRACAO.falas[next]) this._load(next).catch(() => {});
    } catch (error) {
      console.warn('Narração indisponível.', error);
      if (this.cur === cur) this.stop();
    }
  }

  _start(cur) {
    const ctx = this.audio.ctx;
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = cur.buf;
    src.connect(gain);
    gain.connect(this.out);
    src.start(0, cur.offset);
    cur.src = src;
    cur.gain = gain;
    cur.startedAt = ctx.currentTime;
    this.audio.setDucked(true);
  }

  _silence(cur) {
    if (!cur.src) return;
    const now = this.audio.ctx.currentTime;
    cur.gain.gain.setTargetAtTime(0, now, 0.05);
    cur.src.stop(now + 0.3);
    cur.src = null;
    this.audio.setDucked(false);
  }

  stop() {
    if (!this.cur) return;
    this._silence(this.cur);
    this.cur = null;
  }

  pause() {
    const cur = this.cur;
    if (!cur || cur.paused) return;
    cur.offset = this.position;
    cur.paused = true;
    this._silence(cur);
  }

  resume() {
    const cur = this.cur;
    if (!cur || !cur.paused) return;
    cur.paused = false;
    if (cur.buf) this._start(cur);
  }

  setEnabled(on) {
    this.enabled = on;
    try { localStorage.setItem(PREF_KEY, on ? '1' : '0'); } catch { /* armazenamento bloqueado */ }
    if (on) {
      this.unlocked = true;
      this._ensureOutput();
    } else {
      this.stop();
    }
  }

  get position() {
    const cur = this.cur;
    if (!cur) return 0;
    return cur.offset + (cur.src ? this.audio.ctx.currentTime - cur.startedAt : 0);
  }

  // Segundos que faltam para a voz terminar (0 = nada sendo dito).
  get remaining() {
    const cur = this.cur;
    return cur ? Math.max(0.01, cur.end + 0.4 - this.position) : 0;
  }

  // Chamado a cada quadro: quantas palavras já foram ditas, ou null se não há fala.
  update() {
    const cur = this.cur;
    if (!cur) return null;
    const pos = this.position;
    if (cur.src && pos >= cur.end + 0.4) {
      this.lastDone = cur.key;
      cur.src = null; // o áudio acabou sozinho
      this.cur = null;
      this.audio.setDucked(false);
      return null;
    }
    let n = 0;
    while (n < cur.words.length && cur.words[n] <= pos) n++;
    return n;
  }
}
