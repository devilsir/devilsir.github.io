// =============================================================================
// tools/voices/gen_npc_voices.mjs — Grava as vozes dos NPCs e amigos (e as falas
// novas da introdução) com modelos abertos, 100% offline, em Node 22+ e Windows.
//
//   node tools/voices/gen_npc_voices.mjs --runtime DIR --kokoro DIR --piper DIR [--jobs 3]
//
// As pastas dos modelos estão descritas em synth.mjs; elas não vão para o jogo.
// Lê as falas de game/voice/lines-index.js e as vozes de game/voice/cast.js.
// Só grava o que falta (a chave é o hash de "voz|fala"); --clean apaga o que sobrou.
// --redo figurino,bora  grava de novo estas falas da introdução (id em script.js).
// --redo npc  grava de novo TODAS as falas de NPCs e amigos; --who m1,bia limita às vozes
// citadas (faça em lotes). Interrompeu? Rode igual: continua de onde parou (--tmp guarda).
// Uma fala da introdução pode ter `say` (como se pronuncia) e `tone` { speed, pitch }
// (multiplica a velocidade, soma ao tom): gritos, frases corridas.
// Saída: sounds/voices/npc/<voz>/<hash>.mp3 + index.json  ·  sounds/voices/intro/
// O MP3 é feito pelo codificador do próprio Windows (wav2mp3.ps1).
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const mod = (f) => import(pathToFileURL(path.join(ROOT, f)));
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true;
};
const { VOICES } = await mod('game/voice/cast.js');
const { allLines } = await mod('game/voice/lines-index.js');
const intro = await mod('game/cutscene/script.js');

/** FNV-1a 32 bits, igual a voiceKey() em game/cutscene/voices.js. */
export function voiceKey(who, text) {
  let h = 0x811c9dc5;
  for (const c of [...`${who}|${text}`].join('')) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

const NPC = path.join(ROOT, 'sounds/voices/npc');
const INTRO = path.join(ROOT, 'sounds/voices/intro');
const TMP = arg('tmp', path.join(os.tmpdir(), 'backrooms-vozes'));
const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {});

/** Silêncio no fim do WAV: o codificador do Windows joga fora os últimos ~0,08 s. */
const TAIL = 0.14;
const REDO = new Set(String(arg('redo', '')).split(',').filter(Boolean));

const WHO = new Set(String(arg('who', '')).split(',').filter(Boolean));

function todo() {
  const again = REDO.has('npc');
  const list = allLines().map(([who, text]) => ({ set: 'npc', who, text, voice: VOICES[who], redo: again && (!WHO.size || WHO.has(who)) }));
  const old = readJson(path.join(INTRO, 'index.json'));
  for (const l of [...(intro.PROLOGUE || []), ...intro.LINES, ...intro.ARRIVAL]) {
    const redo = REDO.has(l.id);
    if (old[voiceKey(l.who, l.text)] && !redo) continue;
    const v = l.who === 'fita' ? { ...VOICES.nando, speed: 0.9, pitch: -0.9 } : VOICES[l.who];
    list.push({ set: 'intro', redo, who: l.who, text: l.text, say: l.say, voice: { ...v, speed: (v.speed || 1) * (l.tone?.speed || 1), pitch: (v.pitch || 0) + (l.tone?.pitch || 0) } });
  }
  for (const l of list) l.key = voiceKey(l.who, l.text);
  // Piper (rápido) primeiro; depois as curtas: dá para testar enquanto o resto sai
  return list.sort((a, b) => (a.set === 'npc') - (b.set === 'npc') || (a.voice.engine === 'kokoro') - (b.voice.engine === 'kokoro') || a.text.length - b.text.length);
}
const mp3Of = (l) => (l.set === 'intro' ? path.join(INTRO, `${l.who}_${l.key}.mp3`) : path.join(NPC, l.who, `${l.key}.mp3`));

async function worker() {
  const { createSynth, writeWav } = await import('./synth.mjs');
  const say = await createSynth({ runtime: arg('runtime'), kokoro: arg('kokoro'), piper: arg('piper') });
  const back = arg('engine');
  let list = todo();
  if (back) list = [...list.filter((l) => l.voice.engine === back), ...list.filter((l) => l.voice.engine !== back)];
  for (const l of list) {
    const wav = path.join(TMP, `${l.set}_${l.who}_${l.key}.wav`);
    if ((fs.existsSync(mp3Of(l)) && !l.redo) || fs.existsSync(wav) || fs.existsSync(`${wav}.done`)) continue;
    let lock;
    try {
      lock = fs.openSync(`${wav}.lock`, 'wx'); // outro processo já pegou esta
    } catch {
      continue;
    }
    fs.closeSync(lock);
    try {
      const { a, sr } = await say(l.voice, l.say || l.text);
      if (!(a.length > sr * 0.12)) throw new Error('áudio vazio');
      const padded = new Float32Array(a.length + Math.round(sr * TAIL));
      padded.set(a);
      writeWav(`${wav}.part`, padded, sr);
      fs.renameSync(`${wav}.part`, wav);
    } catch (e) {
      console.log('FALHOU', l.who, l.text.slice(0, 60), e.message);
    }
  }
}

/** WAVs prontos → MP3 no lugar certo + index.json. */
function collect() {
  const list = todo();
  const ready = list.filter((l) => fs.existsSync(path.join(TMP, `${l.set}_${l.who}_${l.key}.wav`)));
  if (ready.length) {
    execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(HERE, 'wav2mp3.ps1'), '-dir', TMP], { stdio: 'inherit' });
    for (const l of ready) {
      const src = path.join(TMP, `${l.set}_${l.who}_${l.key}`);
      if (!fs.existsSync(`${src}.mp3`)) continue;
      fs.mkdirSync(path.dirname(mp3Of(l)), { recursive: true });
      fs.copyFileSync(`${src}.mp3`, mp3Of(l));
      const wav = fs.statSync(`${src}.wav`).size;
      const sr = fs.readFileSync(`${src}.wav`).readUInt32LE(24);
      l.dur = +((wav - 44) / 2 / sr - TAIL).toFixed(2);
      fs.rmSync(`${src}.wav`);
      fs.rmSync(`${src}.mp3`);
      fs.rmSync(`${src}.wav.lock`, { force: true });
      if (l.redo && l.set === 'npc') fs.writeFileSync(`${src}.wav.done`, ''); // já regravada
    }
  }
  // índice enxuto dos NPCs: { voz: { hash: duração } }
  const file = path.join(NPC, 'index.json');
  const idx = readJson(file);
  const keep = {};
  let n = 0;
  for (const l of list.filter((o) => o.set === 'npc')) {
    const dur = l.dur ?? idx[l.who]?.[l.key];
    if (!dur || !fs.existsSync(mp3Of(l))) continue;
    (keep[l.who] ||= {})[l.key] = dur;
    n++;
  }
  fs.mkdirSync(NPC, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(keep));
  const iFile = path.join(INTRO, 'index.json');
  const iIdx = readJson(iFile);
  for (const l of list.filter((o) => o.set === 'intro' && o.dur)) iIdx[l.key] = { file: `${l.who}_${l.key}.mp3`, dur: l.dur, who: l.who, text: l.text };
  fs.writeFileSync(iFile, JSON.stringify(iIdx, null, 1));
  if (arg('clean')) {
    for (const v of fs.readdirSync(NPC)) {
      const d = path.join(NPC, v);
      if (!fs.statSync(d).isDirectory()) continue;
      for (const f of fs.readdirSync(d)) if (!keep[v]?.[f.replace('.mp3', '')]) fs.rmSync(path.join(d, f));
    }
  }
  console.log(`${n} de ${list.filter((o) => o.set === 'npc').length} falas prontas`);
}

fs.mkdirSync(TMP, { recursive: true });
if (arg('worker')) await worker();
else if (arg('collect')) collect();
else {
  // sobras de uma execução interrompida
  for (const f of fs.readdirSync(TMP)) if (f.endsWith('.part') || (f.endsWith('.lock') && !fs.existsSync(path.join(TMP, f.slice(0, -5))))) fs.rmSync(path.join(TMP, f));
  const jobs = +arg('jobs', 3);
  await Promise.all(
    Array.from({ length: jobs }, (_, i) =>
      new Promise((ok) => {
        const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...process.argv.slice(2), '--worker', '--engine', i === 0 ? 'piper' : 'kokoro'], { stdio: 'inherit' });
        try {
          os.setPriority(p.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); // não trava o computador
        } catch {
          /* segue na prioridade normal */
        }
        p.on('exit', (code) => {
          if (code) process.exitCode = 1; // um gravador falhou: o que faltou sai na próxima
          ok();
        });
      })
    )
  );
  collect();
}
