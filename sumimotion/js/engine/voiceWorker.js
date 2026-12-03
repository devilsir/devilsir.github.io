import { MAX_VOICE_TEXT, VOICES, VOICE_SAMPLE_RATE } from "./voiceSynthesis.js";

const assets = new URL("../../assets/voices/", import.meta.url);
const runtime = new URL("../../vendor/voice/", import.meta.url);
const styleLength = 256;
const maxTokens = 480;
const maxChars = 220;

// eSpeak NG tie groups mapped to the Kokoro v1.0 phoneme vocabulary.
const tiedPhones = new Map([
  ["aɪ", "I"], ["aʊ", "W"], ["dʒ", "ʤ"], ["dz", "ʣ"], ["eɪ", "A"],
  ["oʊ", "O"], ["əʊ", "Q"], ["ss", "S"], ["ts", "ʦ"], ["tʃ", "ʧ"], ["ɔɪ", "Y"]
]);
const voiceData = new Map();
let engine;

async function localFile(name) {
  const response = await fetch(new URL(name, assets));
  if (!response.ok) throw new Error("Arquivo de voz indisponível: " + name + ".");
  return response;
}

async function loadEngine() {
  const ort = await import(new URL("ort.wasm.min.mjs", runtime));
  const { default: loadEspeak } = await import(new URL("espeak-ng.js", runtime));
  const espeak = await loadEspeak();
  const pronunciation = new espeak.eSpeakNGWorker();
  pronunciation.set_voice("pt-br");
  const phonemize = (text) => {
    const { code, ipa } = pronunciation.synthesize_ipa(text);
    if (code !== 0) throw new Error("Não foi possível interpretar a pronúncia deste texto.");
    return ipa.trim().replace(/[^_\s]+/g, (phone) => phone.replace(/(?:aɪ|aʊ|dʒ|dz|eɪ|oʊ|əʊ|ss|ts|tʃ|ɔɪ)/g, (tie) => tiedPhones.get(tie)))
      .replaceAll("_", "").replace(/\s+/g, " ");
  };
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  ort.env.wasm.wasmPaths = runtime.href;
  const config = await (await localFile("tokenizer.json")).json();
  const session = await ort.InferenceSession.create(new URL("model_quantized.onnx", assets).href, {
    executionProviders: ["wasm"]
  });
  return { ort, phonemize, vocabulary: config.model.vocab, session };
}

function splitText(text) {
  const sentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" }).segment(text);
  const parts = [];
  for (const { segment } of sentences) {
    let rest = segment.trim();
    while (rest.length > maxChars) {
      const space = rest.lastIndexOf(" ", maxChars);
      const end = space > 0 ? space : maxChars;
      parts.push(rest.slice(0, end));
      rest = rest.slice(end).trim();
    }
    if (rest) parts.push(rest);
  }
  return parts;
}

async function tokenize(text, phonemize, vocabulary) {
  const segments = text.replace(/[–−]/g, "—").replace(/\.{3}/g, "…")
    .split(/([;:,.!?—…"“”()]+)(?!\d)/);
  const phones = [];
  for (let i = 0; i < segments.length; i++) {
    const value = segments[i];
    if (!value.trim()) {
      phones.push(value);
      continue;
    }
    if (i % 2) {
      phones.push(value);
      continue;
    }
    const ipa = phonemize(value.trim());
    phones.push(value.match(/^\s*/)[0], ipa, value.match(/\s*$/)[0]);
  }
  const ipa = phones.join("").replace(/([^\s])[\u0361\u035c^]([^\s])/g, (_, a, b) => tiedPhones.get(a + b) ?? a + b);
  return Array.from(ipa.trim().replace(/\s+/g, " "), (char) => vocabulary[char])
    .filter((id) => Number.isInteger(id) && id > 0);
}

async function* tokenChunks(text, phonemize, vocabulary) {
  const tokens = await tokenize(text, phonemize, vocabulary);
  if (tokens.length <= maxTokens) {
    if (tokens.length) yield tokens;
    return;
  }
  const middle = Math.floor(text.length / 2);
  const space = text.lastIndexOf(" ", middle);
  const split = space > 0 ? space : middle;
  yield* tokenChunks(text.slice(0, split), phonemize, vocabulary);
  yield* tokenChunks(text.slice(split).trim(), phonemize, vocabulary);
}

function transpose(samples, ratio) {
  if (ratio === 1) return samples;
  return Float32Array.from({ length: Math.floor(samples.length / ratio) }, (_, index) => {
    const position = index * ratio;
    const lower = Math.floor(position);
    const fraction = position - lower;
    return samples[lower] * (1 - fraction) + (samples[lower + 1] ?? samples[lower]) * fraction;
  });
}

function combine(chunks) {
  const gap = Math.round(VOICE_SAMPLE_RATE * 0.14);
  const size = chunks.reduce((total, chunk) => total + chunk.length, 0) + gap * (chunks.length - 1);
  const samples = new Float32Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    samples.set(chunk, offset);
    offset += chunk.length + gap;
  }
  return samples;
}

self.onmessage = async ({ data }) => {
  try {
    const { voice, speed, pitch } = data;
    const text = data.text.trim().normalize("NFC");
    if (!/[\p{L}\p{N}]/u.test(text) || text.length > MAX_VOICE_TEXT || !VOICES.some(({ id }) => id === voice)) {
      throw new Error("Selecione uma voz e digite um texto válido em português.");
    }
    if (!engine) {
      self.postMessage({ progress: "Carregando os arquivos locais do Kokoro…" });
      engine = await loadEngine();
    }
    const { ort, phonemize, vocabulary, session } = engine;
    if (!voiceData.has(voice)) {
      const buffer = await (await localFile(voice + ".bin")).arrayBuffer();
      if (buffer.byteLength !== 510 * styleLength * 4) throw new Error("Arquivo de timbre inválido.");
      voiceData.set(voice, new Float32Array(buffer));
    }
    const style = voiceData.get(voice);
    const ratio = 2 ** (pitch / 12);
    const parts = splitText(text);
    const chunks = [];
    for (let index = 0; index < parts.length; index++) {
      self.postMessage({ progress: "Gerando fala · trecho " + (index + 1) + " de " + parts.length });
      for await (const tokens of tokenChunks(parts[index], phonemize, vocabulary)) {
        const ids = BigInt64Array.from([0, ...tokens, 0], BigInt);
        const offset = tokens.length * styleLength;
        const { waveform } = await session.run({
          input_ids: new ort.Tensor("int64", ids, [1, ids.length]),
          style: new ort.Tensor("float32", style.subarray(offset, offset + styleLength), [1, styleLength]),
          speed: new ort.Tensor("float32", [speed / ratio], [1])
        });
        const samples = waveform.data;
        if (!samples.length || !samples.every(Number.isFinite) || !samples.some((sample) => Math.abs(sample) > 0.001)) {
          throw new Error("O sintetizador não produziu áudio válido para este trecho.");
        }
        chunks.push(transpose(samples, ratio));
      }
    }
    if (!chunks.length) throw new Error("Digite palavras ou números para gerar áudio.");
    const samples = combine(chunks);
    self.postMessage({ samples }, [samples.buffer]);
  } catch (error) {
    self.postMessage({ error: error.message || "Não foi possível gerar a voz." });
  }
};
