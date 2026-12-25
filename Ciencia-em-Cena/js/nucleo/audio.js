// Áudio sintetizado com Web Audio. Um único contexto para o app inteiro, criado só
// depois de um gesto do visitante. Toda voz ativa fica registrada para poder parar.
// As NOTAS são dados e ficam em `registro`. Afinação, aplauso e murmúrio são teatro.

import { pref } from "./progresso.js";

let ctx = null;
let saida = null;
let sala = null; // entrada da reverberação
const vozes = new Set();
export const registro = []; // últimas notas agendadas, para conferência nos testes

// Parciais: [múltiplo da frequência, amplitude, duração em s]
const TIMBRES = {
  corda: { tipo: "triangle", ataque: 0.006, parciais: [[1, 0.5, 1.1], [2, 0.18, 0.7], [3, 0.07, 0.4]] },
  madeira: { tipo: "sine", ataque: 0.002, parciais: [[1, 0.6, 0.42], [3.93, 0.2, 0.12], [9.2, 0.05, 0.05]] },
  sino: { tipo: "sine", ataque: 0.004, parciais: [[1, 0.45, 1.0], [2.76, 0.12, 0.5], [5.4, 0.04, 0.25]] },
};

const ganhoAlvo = () => (pref().mudo ? 0 : pref().volume * 0.6);

/** O eco de uma sala de concerto: ruído que decai em dois segundos. */
function ecoDaSala() {
  const n = Math.floor(ctx.sampleRate * 2.1);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let grave = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      grave += (Math.random() * 2 - 1 - grave) * (0.55 - 0.42 * u); // os agudos morrem antes
      d[i] = grave * (1 - u) ** 3.2 * Math.min(1, i / 500);
    }
  }
  const eco = ctx.createConvolver();
  eco.buffer = b;
  return eco;
}

/** Chamar sempre dentro de um clique ou tecla. Falha em silêncio se não houver áudio. */
export function ativar() {
  try {
    if (!ctx) {
      const Contexto = window.AudioContext ?? window.webkitAudioContext;
      if (!Contexto) return false;
      ctx = new Contexto();
      saida = ctx.createGain();
      saida.gain.value = ganhoAlvo();
      const limite = ctx.createDynamicsCompressor();
      saida.connect(limite).connect(ctx.destination);
      sala = ctx.createGain();
      sala.gain.value = 0.5;
      sala.connect(ecoDaSala()).connect(saida);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return true;
  } catch {
    ctx = null;
    return false;
  }
}

export function atualizarVolume() {
  if (ctx) saida.gain.setTargetAtTime(ganhoAlvo(), ctx.currentTime, 0.02);
}

export function nota({ timbre, freq, atraso = 0, ganho = 1 }) {
  if (!ctx || pref().mudo) return null;
  const t = TIMBRES[timbre];
  const em = ctx.currentTime + atraso;
  const voz = { em, timbre, osc: [], saida: ctx.createGain() };
  voz.saida.gain.value = ganho;
  voz.saida.connect(saida);
  voz.saida.connect(sala);
  let restam = t.parciais.length;
  for (const [mult, amp, dur] of t.parciais) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = t.tipo;
    o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0, em);
    g.gain.linearRampToValueAtTime(amp, em + t.ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, em + dur);
    o.connect(g).connect(voz.saida);
    o.start(em);
    o.stop(em + dur + 0.02);
    o.onended = () => {
      if (--restam === 0) { voz.saida.disconnect(); vozes.delete(voz); }
    };
    voz.osc.push(o);
  }
  vozes.add(voz);
  registro.push({ timbre, em });
  if (registro.length > 400) registro.shift();
  return voz;
}

/** Um som de cena: não é dado, não entra no registro, mas para junto com os outros. */
function deCena(fontes, no) {
  const voz = { em: ctx.currentTime, cena: true, osc: fontes, saida: no };
  let restam = fontes.length;
  for (const f of fontes) f.onended = () => { if (--restam === 0) { no.disconnect(); vozes.delete(voz); } };
  vozes.add(voz);
  return voz;
}
const pronto = () => ctx && !pref().mudo;

/** A orquestra afina: lá, ré e mi entram aos poucos e somem quando a cortina abre. */
export function afinar(duracao = 5) {
  if (!pronto()) return;
  const t0 = ctx.currentTime;
  const mesa = ctx.createGain();
  mesa.gain.setValueAtTime(0, t0);
  mesa.gain.linearRampToValueAtTime(0.13, t0 + duracao * 0.45);
  mesa.gain.exponentialRampToValueAtTime(0.0008, t0 + duracao);
  const filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(380, t0);
  filtro.frequency.linearRampToValueAtTime(1900, t0 + duracao * 0.55);
  filtro.frequency.linearRampToValueAtTime(500, t0 + duracao);
  filtro.connect(mesa);
  mesa.connect(saida);
  mesa.connect(sala);
  deCena([[110, 0], [220, 0.1], [440, 0.3], [293.66, 0.9], [329.63, 1.1], [659.26, 1.4], [146.83, 0.6], [441.6, 0.5]].map(([f, em], i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f * (1 + (i % 2 ? 0.011 : -0.009)), t0 + em); // cada um procura a altura certa
    o.frequency.linearRampToValueAtTime(f, t0 + em + 1.3);
    g.gain.setValueAtTime(0, t0 + em);
    g.gain.linearRampToValueAtTime(0.16 / (1 + i * 0.18), t0 + em + 0.7);
    o.connect(g).connect(filtro);
    o.start(t0 + em);
    o.stop(t0 + duracao + 0.05);
    return o;
  }), mesa);
}

let palmas = null;
/** Plateia: centenas de palmas soltas, que chegam juntas e se espalham. */
export function aplaudir(duracao = 4.2, forca = 1) {
  if (!pronto()) return;
  if (!palmas) {
    const sr = ctx.sampleRate;
    const n = Math.floor(sr * 4.6);
    palmas = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = palmas.getChannelData(c);
      for (let k = 0; k < 620; k++) {
        const u = Math.random();
        const em = Math.floor(n * (u < 0.12 ? u : 0.03 + 0.92 * u ** 0.85));
        const vol = 0.1 + Math.random() * 0.24;
        const dura = 0.006 + Math.random() * 0.009;
        const grave = 0.25 + Math.random() * 0.5;
        let v = 0;
        for (let i = 0; i < sr * 0.045 && em + i < n; i++) { v += (Math.random() * 2 - 1 - v) * grave; d[em + i] += v * vol * Math.exp(-i / (sr * dura)); }
      }
    }
  }
  const t0 = ctx.currentTime;
  const f = ctx.createBufferSource();
  f.buffer = palmas;
  const banda = ctx.createBiquadFilter();
  banda.type = "bandpass";
  banda.frequency.value = 1350;
  banda.Q.value = 0.5;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(0.85 * forca, t0 + 0.35);
  g.gain.setValueAtTime(0.85 * forca, t0 + duracao * 0.5);
  g.gain.linearRampToValueAtTime(0, t0 + duracao);
  f.connect(banda).connect(g);
  g.connect(saida);
  g.connect(sala);
  f.start(t0);
  f.stop(t0 + duracao + 0.05);
  deCena([f], g);
}

/**
 * A fala vira melodia, uma sílaba por nota, como um instrumento que resmunga. O texto está
 * na legenda. Pergunta sobe no fim; frase que termina desce.
 */
export function murmurar(quem, texto, passo = 0.13) {
  if (!pronto() || quem === "rubrica") return;
  const voz = quem === "nair" ? { base: 233, tipo: "sawtooth", f1: 760, f2: 1500 } : { base: 116, tipo: "sawtooth", f1: 480, f2: 1050 };
  const t0 = ctx.currentTime + 0.12;
  const palavras = texto.split(" ");
  const fim = t0 + palavras.length * passo + 0.2;
  const o = ctx.createOscillator();
  o.type = voz.tipo;
  o.frequency.setValueAtTime(voz.base, t0);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  const [b1, b2] = [voz.f1, voz.f2].map((f) => { const b = ctx.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = 5; return b; });
  palavras.forEach((p, i) => {
    const em = t0 + i * passo;
    const letra = p.toLowerCase().normalize("NFD").match(/[aeiou]/)?.[0] ?? "a";
    const vogal = { a: [1.05, 1], e: [0.72, 1.35], i: [0.48, 1.7], o: [0.68, 0.72], u: [0.46, 0.6] }[letra];
    const queda = 1 - (0.16 * i) / palavras.length;
    const sobe = /\?$/.test(p) ? 1.32 : /[.!]$/.test(p) ? 0.86 : 1 + 0.13 * Math.sin(i * 2.4 + p.length);
    o.frequency.linearRampToValueAtTime(voz.base * queda * sobe, em + passo * 0.4);
    b1.frequency.linearRampToValueAtTime(voz.f1 * vogal[0], em + passo * 0.35);
    b2.frequency.linearRampToValueAtTime(voz.f2 * vogal[1], em + passo * 0.35);
    const vol = /[,.;:?!]$/.test(p) ? 0.1 : 0.17;
    g.gain.linearRampToValueAtTime(vol, em + passo * 0.25);
    g.gain.linearRampToValueAtTime(/[,.;:?!]$/.test(p) ? 0.0001 : 0.03, em + passo * 0.95);
  });
  g.gain.linearRampToValueAtTime(0, fim);
  o.connect(b1).connect(g);
  o.connect(b2).connect(g);
  g.connect(saida);
  g.connect(sala);
  o.start(t0);
  o.stop(fim + 0.05);
  deCena([o], g);
}

function silenciar(voz) {
  for (const o of voz.osc) { try { o.stop(); } catch { /* já parou */ } }
}

/** Uma fala nova interrompe a anterior. */
export function calarCena() { for (const v of vozes) if (v.cena) silenciar(v); }

/** Cancela só o que ainda não começou a soar (pausa, salto, troca de velocidade). Devolve as vozes caladas. */
export function cancelarFuturas() {
  const caladas = [];
  if (!ctx) return caladas;
  for (const v of vozes) {
    if (v.cena || v.em <= ctx.currentTime || v.calada) continue;
    v.calada = true;
    caladas.push(v);
    const i = registro.findIndex((r) => r.em === v.em && r.timbre === v.timbre);
    if (i >= 0) registro.splice(i, 1);
    silenciar(v);
  }
  return caladas;
}

/** Saída de sala: nada continua tocando. */
export function pararTudo() {
  if (!ctx) return;
  for (const v of vozes) silenciar(v);
}

export const vozesAtivas = () => vozes.size;
