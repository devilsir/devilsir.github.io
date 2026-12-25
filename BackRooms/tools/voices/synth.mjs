// =============================================================================
// tools/voices/synth.mjs — Síntese de voz offline em Node (sem Python): Kokoro 82M
// (Apache 2.0) e Piper pt-BR, com ONNX Runtime Web e eSpeak NG em WebAssembly.
// Usado por gen_npc_voices.mjs. As três pastas ficam FORA do jogo:
//   runtime  ort.wasm.min.mjs, ort-wasm-simd-threaded.{mjs,wasm}, espeak-ng.{js,data}
//   kokoro   model_quantized.onnx, tokenizer.json, pf_dora.bin, pm_alex.bin, pm_santa.bin
//   piper    pt_BR-{faber,cadu,jeff}-medium.onnx(.json)
// Uma voz: { engine:'kokoro', style:'pf_dora' | [['pf_dora',.8],['pm_alex',.2]], speed, pitch }
//          { engine:'piper', model:'pt_BR-faber-medium', speed, pitch }   (pitch em semitons)
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TIED = new Map([['aɪ', 'I'], ['aʊ', 'W'], ['dʒ', 'ʤ'], ['dz', 'ʣ'], ['eɪ', 'A'], ['oʊ', 'O'], ['əʊ', 'Q'], ['ss', 'S'], ['ts', 'ʦ'], ['tʃ', 'ʧ'], ['ɔɪ', 'Y']]);

/** Grafias para o sintetizador (estrangeirismos, siglas, gritos em caixa alta). */
const SPOKEN = [
  [/Backrooms/g, 'Bécrums'],
  [/creepypasta/gi, 'crípipásta'],
  [/\bB\.N\.T\.G\.?/g, 'bê ene tê gê'],
  [/\bM\.E\.G\.?/g, 'mégui'],
  [/\bVHS\b/g, 'vê agá ésse'],
  [/\bLevel Fun\b/g, 'lével fan'],
  [/\bPoolrooms\b/g, 'pulrums'],
  [/\bHub\b/g, 'râbi'],
  [/\bNexus\b/g, 'néksus'],
  [/\bEXIT\b/g, 'éksit'],
  [/\bcr\b/g, 'créditos'],
  [/=\)/g, ''],
];
export function spoken(text) {
  let t = text.replace(/["“”«»]/g, '').replace(/—\s*$/, '').replace(/\s*—\s*/g, ', ').replace(/^, /, '').replace(/\n+/g, ' ');
  for (const [a, b] of SPOKEN) t = t.replace(a, b);
  t = t.replace(/(?<![\p{L}])([\p{Lu}]{2,})(?![\p{L}])/gu, (m) => m[0] + m.slice(1).toLowerCase());
  return t.replace(/…/g, '... ').replace(/\s+/g, ' ').replace(/^[\s.,;]+/, '').trim();
}

export async function createSynth({ runtime, kokoro, piper }) {
  const f0 = globalThis.fetch;
  globalThis.fetch = async (u, o) => {
    const s = String(u?.url || u);
    if (s.startsWith('file:')) return new Response(fs.readFileSync(new URL(s)), { headers: { 'content-type': s.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' } });
    return f0(u, o);
  };
  const base = pathToFileURL(path.resolve(runtime) + path.sep);
  const ort = await import(new URL('ort.wasm.min.mjs', base));
  ort.env.wasm.wasmPaths = base.href;
  ort.env.wasm.numThreads = 1;
  const { default: load } = await import(new URL('espeak-ng.js', base));
  const es = await load({ locateFile: (f) => path.join(runtime, f) });
  const speak = new es.eSpeakNGWorker();
  speak.set_voice('pt-br');
  const ipaOf = (t) => {
    const r = speak.synthesize_ipa(t);
    if (r.code !== 0) throw new Error(`eSpeak não leu: ${t}`);
    return r.ipa.trim();
  };
  /** Texto → fonemas, preservando a pontuação (ela dá a entonação). */
  const phones = (text, tie) =>
    text
      .replace(/\.{3}/g, '…')
      .split(/([;:,.!?…()]+)(?!\d)/)
      .map((seg, i) => {
        if (i % 2 || !seg.trim()) return seg;
        let ipa = ipaOf(seg.trim());
        if (tie) ipa = ipa.replace(/[^_\s]+/g, (p) => p.replace(/(?:aɪ|aʊ|dʒ|dz|eɪ|oʊ|əʊ|ss|ts|tʃ|ɔɪ)/g, (m) => TIED.get(m)));
        return seg.match(/^\s*/)[0] + ipa.replaceAll('_', '').replace(/\s+/g, ' ') + seg.match(/\s*$/)[0];
      })
      .join('')
      .replace(/\s+/g, ' ')
      .trim();

  const sessions = new Map();
  const session = async (file) => {
    if (!sessions.has(file)) sessions.set(file, await ort.InferenceSession.create(new Uint8Array(fs.readFileSync(file)), { executionProviders: ['wasm'] }));
    return sessions.get(file);
  };
  const vocab = JSON.parse(fs.readFileSync(path.join(kokoro, 'tokenizer.json'), 'utf8')).model.vocab;
  const styles = new Map();
  const styleOf = (s) => {
    const k = JSON.stringify(s);
    if (!styles.has(k)) {
      const mix = typeof s === 'string' ? [[s, 1]] : s;
      const out = new Float32Array(510 * 256);
      for (const [name, w] of mix) {
        const b = fs.readFileSync(path.join(kokoro, `${name}.bin`));
        const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
        for (let i = 0; i < out.length; i++) out[i] += a[i] * w;
      }
      styles.set(k, out);
    }
    return styles.get(k);
  };

  async function kokoroSay(v, text, speed) {
    const parts = [];
    for (const { segment } of new Intl.Segmenter('pt-BR', { granularity: 'sentence' }).segment(text)) {
      // frases curtinhas juntas: a entonação fica mais natural
      if (parts.length && (parts.at(-1).length < 40 || segment.length < 25) && parts.at(-1).length + segment.length < 200) parts[parts.length - 1] += segment;
      else parts.push(segment);
    }
    const chunks = [];
    const st = styleOf(v.style);
    const s = await session(path.join(kokoro, 'model_quantized.onnx'));
    for (const part of parts) {
      const ids = Array.from(phones(part, true), (c) => vocab[c]).filter((i) => Number.isInteger(i) && i > 0).slice(0, 500);
      if (!ids.length) continue;
      const feed = {
        input_ids: new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0], BigInt), [1, ids.length + 2]),
        style: new ort.Tensor('float32', st.slice(ids.length * 256, ids.length * 256 + 256), [1, 256]),
        speed: new ort.Tensor('float32', new Float32Array([speed]), [1]),
      };
      const { waveform } = await s.run(feed);
      chunks.push(trim(Float32Array.from(waveform.data), 24000));
    }
    return { a: join(chunks, 24000, 0.16), sr: 24000 };
  }

  async function piperSay(v, text, speed) {
    const file = path.join(piper, `${v.model}.onnx`);
    const cfg = JSON.parse(fs.readFileSync(`${file}.json`, 'utf8'));
    const map = cfg.phoneme_id_map;
    const pad = map._ || [0];
    const ids = [...(map['^'] || [1]), ...pad];
    for (const c of phones(text, false).normalize('NFD').replace(/…/g, '...')) {
      const m = map[c];
      if (m) ids.push(...m, ...pad);
    }
    ids.push(...(map.$ || [2]));
    const s = await session(file);
    const { output } = await s.run({
      input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
      scales: new ort.Tensor('float32', new Float32Array([0.6, 1 / speed, 0.75]), [3]),
    });
    return { a: Float32Array.from(output.data), sr: cfg.audio.sample_rate };
  }

  /**
   * Palavra soletrada em sílabas ("FI-GU-RI-NO"): numa frase só o sintetizador engole as
   * primeiras. Cada sílaba é falada sozinha (vogal dobrada = sílaba inteira) e emendada.
   */
  async function saySyllables(voice, text, word) {
    const [before, after] = [text.slice(0, text.indexOf(word)), text.slice(text.indexOf(word) + word.length)];
    const parts = [];
    let sr = 24000;
    const add = async (v, t, max) => {
      if (!/\p{L}/u.test(t)) return;
      const r = await say(v, t);
      sr = r.sr;
      let a = r.a;
      const n = Math.floor(sr * max);
      if (a.length > n) {
        const f = Math.floor(sr * 0.05);
        a = a.slice(0, n);
        for (let i = 0; i < f; i++) a[n - 1 - i] *= i / f;
      }
      parts.push(a);
    };
    await add(voice, before, 99);
    for (const s of word.toLowerCase().split('-')) await add({ ...voice, speed: (voice.speed || 1) * 0.9 }, `${s[0].toUpperCase()}${s.slice(1)}${s.at(-1)}.`, 0.42);
    await add(voice, after, 99);
    return { a: join(parts, sr, 0.07), sr };
  }

  /** Fala pronta (Float32Array mono) e a taxa de amostragem. */
  return say;
  async function say(voice, text) {
    const word = text.match(/\p{Lu}{1,4}(?:-\p{Lu}{1,4}){2,}/u)?.[0];
    if (word) return saySyllables(voice, text, word);
    const r = 2 ** ((voice.pitch || 0) / 12);
    const speed = ((voice.speed || 1) * (text.endsWith('!') ? 1.05 : 1)) / r; // a reamostragem acelera; compensa
    const { a, sr } = await (voice.engine === 'piper' ? piperSay : kokoroSay)(voice, spoken(text), speed);
    return { a: finish(resample(a, r), sr, voice), sr };
  }
}

function trim(a, sr, thr = 0.012) {
  let i = 0;
  let j = a.length - 1;
  while (i < j && Math.abs(a[i]) < thr) i++;
  while (j > i && Math.abs(a[j]) < thr) j--;
  const pad = Math.floor(sr * 0.04);
  return a.slice(Math.max(0, i - pad), Math.min(a.length, j + pad));
}
function join(list, sr, gap) {
  const g = Math.floor(sr * gap);
  const out = new Float32Array(list.reduce((n, c) => n + c.length + g, -g));
  let o = 0;
  for (const c of list) {
    out.set(c, o);
    o += c.length + g;
  }
  return out;
}
function resample(a, r) {
  if (r === 1) return a;
  const out = new Float32Array(Math.floor(a.length / r));
  for (let i = 0; i < out.length; i++) {
    const p = i * r;
    const k = Math.floor(p);
    out[i] = a[k] + ((a[k + 1] ?? a[k]) - a[k]) * (p - k);
  }
  return out;
}
/** Volume igual para todas (~ -19 dBFS), sem estourar; `rasp` = voz áspera (0..1). */
function finish(a, sr, voice) {
  a = trim(a, sr);
  if (voice.rasp) for (let i = 0; i < a.length; i++) a[i] *= 1 - voice.rasp * (0.5 + 0.5 * Math.sin((2 * Math.PI * 37 * i) / sr));
  let m = 0;
  for (const x of a) m += x;
  m /= a.length || 1;
  let e = 0;
  for (let i = 0; i < a.length; i++) {
    a[i] -= m;
    e += a[i] * a[i];
  }
  const k = 0.11 / (Math.sqrt(e / (a.length || 1)) + 1e-9);
  let peak = 0;
  for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs((a[i] *= k)));
  const c = peak > 0.89 ? 0.89 / peak : 1;
  const f = Math.floor(sr * 0.012);
  for (let i = 0; i < a.length; i++) a[i] *= c * Math.min(1, i / f, (a.length - 1 - i) / f);
  return a;
}

export function writeWav(file, a, sr) {
  const b = Buffer.alloc(44 + a.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + a.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(a.length * 2, 40);
  for (let i = 0; i < a.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, a[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}
