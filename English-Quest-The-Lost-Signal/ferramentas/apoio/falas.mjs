// node falas.mjs <parte> <de>  — grava todas as falas em WAV com Piper (Amy, en-US). Pula as que já existem com o mesmo texto.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { pathToFileURL } from 'node:url'; import { GAME } from './cdp.mjs';
const V = path.join(import.meta.dirname, 'voz'), OUT = path.join(import.meta.dirname, '../wav'); fs.mkdirSync(OUT, { recursive: true });
const c = { window: {} }; c.EQ = c.window.EQ = {}; vm.runInNewContext(fs.readFileSync(path.join(GAME, 'data/content.js'), 'utf8'), c); const C = c.window.EQ.CONTENT;
const VOZ = { Echo: { pitch: 0.6, speed: 0.94, radio: true }, Lia: { pitch: 2.4, speed: 1.0 }, Kai: { pitch: -3.4, speed: 1.02 }, Nova: { pitch: -0.6, speed: 1.04 }, 'Professor Pixel': { pitch: -5.2, speed: 0.93, bits: true }, Glitch: { pitch: 4.6, speed: 1.08, glitch: true }, narra: { pitch: 0, speed: 0.9 } };
const lista = [], add = (id, text, v = 'narra') => lista.push({ id, text, v }), GAP = /_{2,}/;
for (const m of [...C.missions, ...Object.values(C.bosses)]) {
  const k = String(m.id).replace('boss-', ''); m.story.forEach((l, i) => add(`h-${k}-${i}`, l.en, l.who)); add('m-' + k, m.message, 'Echo');
  for (const q of m.questions) {
    if (q.listen) add(q.id + '-o', q.listen); else add(q.id + '-p', q.prompt);
    if (q.listen || q.type === 'match' || q.type === 'order') { if (!q.listen) add(q.id + '-s', q.answer.map((a) => (Array.isArray(a) ? a.join(/[,.?]$/.test(a[0]) ? ' ' : ': ') : a)).map((s) => (/[.?!]$/.test(s) ? s : s + '.')).join(' ')); continue; }
    if (q.type === 'choice') add(q.id + '-s', GAP.test(q.prompt) ? q.prompt.replace(GAP, q.answer) : q.answer); else if (q.type === 'sentence') add(q.id + '-s', q.answer.join(' ') + (q.end || '.')); else if (q.type === 'room') add(q.id + '-s', q.prompt);
  }
}
const parte = +process.argv[2] || 0, de = +process.argv[3] || 1; if (process.argv[2] === 'lista') { console.log(lista.length, 'falas,', lista.reduce((n, x) => n + x.text.length, 0), 'letras'); process.exit(); }
const base = pathToFileURL(V + path.sep), f0 = fetch; globalThis.fetch = async (u, o) => { const s = String(u?.url || u); return s.startsWith('file:') ? new Response(fs.readFileSync(new URL(s)), { headers: { 'content-type': s.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' } }) : f0(u, o); };
const ort = await import(new URL('ort.wasm.min.mjs', base)); ort.env.wasm.wasmPaths = base.href; ort.env.wasm.numThreads = 1;
const es = await (await import(new URL('espeak-ng.js', base))).default({ locateFile: (f) => path.join(V, f) }), sp = new es.eSpeakNGWorker(); sp.set_voice('en-us');
const cfg = JSON.parse(fs.readFileSync(path.join(V, 'en_US-amy-medium.onnx.json'), 'utf8')), map = cfg.phoneme_id_map, SR = cfg.audio.sample_rate, S = await ort.InferenceSession.create(new Uint8Array(fs.readFileSync(path.join(V, 'en_US-amy-medium.onnx'))), { executionProviders: ['wasm'] });
const { writeWav } = await import(new URL('synth.mjs', base));
const fala = (t) => t.replace(/[“”"]/g, '').replace(/’/g, "'").replace(/…/g, '...').replace(/\b(un|im|dis|ir|mis)-(?=\W|$)/g, '$1').replace(/\b2040\b/g, 'twenty forty').replace(/\b2024\b/g, 'twenty twenty four').replace(/\b2030\b/g, 'twenty thirty').replace(/\b(\d{1,2}):00\b/g, "$1 o'clock").replace(/\b(\d{1,2}):(\d\d)\b/g, '$1 $2').replace(/\bp\.m\./g, 'P M').replace(/\ba\.m\./g, 'A M').replace(/\bMs\./g, 'Miz').replace(/\s+/g, ' ').trim();
const phones = (t) => t.split(/([;:,.!?]+)(?!\d)/).map((s, i) => { if (i % 2 || !s.trim()) return s; const r = sp.synthesize_ipa(s.trim()); if (r.code) throw new Error('ipa: ' + s); return s.match(/^\s*/)[0] + r.ipa.trim().replaceAll('_', '').replace(/\s+/g, ' ') + s.match(/\s*$/)[0]; }).join('').replace(/\s+/g, ' ').trim();
async function amy(text, speed) { const ids = [...map['^'], ...map._]; for (const ch of phones(fala(text)).normalize('NFD')) if (map[ch]) ids.push(...map[ch], ...map._); ids.push(...map.$); const { output } = await S.run({ input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]), scales: new ort.Tensor('float32', new Float32Array([0.55, 1 / speed, 0.7]), [3]) }); return Float32Array.from(output.data); }
const resample = (a, r) => { if (r === 1) return a; const o = new Float32Array(Math.floor(a.length / r)); for (let i = 0; i < o.length; i++) { const p = i * r, k = Math.floor(p), t = p - k, y0 = a[k - 1] ?? a[k], y1 = a[k], y2 = a[k + 1] ?? y1, y3 = a[k + 2] ?? y2; o[i] = y1 + 0.5 * t * (y2 - y0 + t * (2 * y0 - 5 * y1 + 4 * y2 - y3 + t * (3 * (y1 - y2) + y3 - y0))); } return o; };
const trim = (a) => { let i = 0, j = a.length - 1; while (i < j && Math.abs(a[i]) < 0.012) i++; while (j > i && Math.abs(a[j]) < 0.012) j--; const p = (SR * 0.05) | 0; return a.slice(Math.max(0, i - p), Math.min(a.length, j + p * 2)); };
const biquad = (a, type, f, q) => { const w = (2 * Math.PI * f) / SR, al = Math.sin(w) / (2 * q), cs = Math.cos(w), hp = type === 'hp', b0 = hp ? (1 + cs) / 2 : (1 - cs) / 2, b1 = hp ? -(1 + cs) : 1 - cs, a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al, o = new Float32Array(a.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < a.length; i++) { const x = a[i], y = (b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; o[i] = y; } return o; };
function efeito(a, v) {
  if (v.radio) { const f = biquad(biquad(a, 'hp', 260, 0.7), 'lp', 4600, 0.7), d = (SR * 0.017) | 0; a = f.map((x, i) => x * 0.86 + (f[i - d] || 0) * 0.2 * (1 + 0.4 * Math.sin(i / 2600)) + (Math.random() - 0.5) * 0.0045); } // rádio leve, sem perder nitidez
  if (v.bits) { const f = biquad(a, 'hp', 130, 0.7); let h = 0; a = f.map((x, i) => { if (i % 2 === 0) h = Math.round(x * 90) / 90; return x * 0.62 + h * 0.38; }); a = biquad(a, 'lp', 6000, 0.7); }
  if (v.glitch) a = a.map((x, i) => x * (0.84 + 0.16 * Math.sin((2 * Math.PI * 58 * i) / SR)));
  return a;
}
function nivel(a) { let e = 0, n = 0; for (const x of a) if (Math.abs(x) > 0.01) { e += x * x; n++; } const k = 0.13 / (Math.sqrt(e / (n || 1)) + 1e-9); let pk = 0; a = a.map((x) => { x *= k; pk = Math.max(pk, Math.abs(x)); return x; }); const c = pk > 0.92 ? 0.92 / pk : 1, f = (SR * 0.01) | 0; return a.map((x, i) => x * c * Math.min(1, i / f, (a.length - 1 - i) / f)); }
const bip = () => { const n = (SR * 0.42) | 0; return Float32Array.from({ length: n }, (_, i) => { const e = Math.min(1, i / 500, (n - i) / 500); return e * (0.05 * Math.sin((2 * Math.PI * 740 * i) / SR) + 0.035 * (Math.random() * 2 - 1)); }); }; // a lacuna soa como sinal perdido
const junta = (l) => { const o = new Float32Array(l.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of l) { o.set(x, p); p += x.length; } return o; };
const reg = path.join(OUT, `textos-${parte}.json`), feito = fs.existsSync(reg) ? JSON.parse(fs.readFileSync(reg)) : {}; let t0 = Date.now(), dur = 0, k = 0;
for (const [i, x] of lista.entries()) {
  if (i % de !== parte) continue; const f = path.join(OUT, x.id + '.wav'), sig = JSON.stringify([x.text, VOZ[x.v]]); if (feito[x.id] === sig && fs.existsSync(f)) continue;
  const v = VOZ[x.v], r = 2 ** (v.pitch / 12), diz = async (t) => trim(efeito(resample(await amy(t, v.speed / r), r), v)); let a;
  if (GAP.test(x.text)) { const [p, q] = x.text.split(GAP).map((s) => s.trim()), l = []; if (/[a-z]/i.test(p)) l.push(nivel(await diz(p))); l.push(bip()); if (/[a-z]/i.test(q)) l.push(nivel(await diz(q))); a = junta(l); } else a = nivel(await diz(x.text));
  writeWav(f, a, SR); feito[x.id] = sig; dur += a.length / SR; if (++k % 10 === 0) { fs.writeFileSync(reg, JSON.stringify(feito)); console.log(`parte ${parte}: ${k} falas, ${dur.toFixed(0)}s de áudio em ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
}
fs.writeFileSync(reg, JSON.stringify(feito)); console.log(`parte ${parte} pronta: ${k} falas, ${dur.toFixed(0)}s de áudio`);
