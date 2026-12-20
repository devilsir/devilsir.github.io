// Áudio sintetizado com Web Audio. Um único contexto para o app inteiro, criado só
// depois de um gesto do visitante. Toda voz ativa fica registrada para poder parar.

import { pref } from "./progresso.js";

let ctx = null;
let saida = null;
const vozes = new Set();
export const registro = []; // últimas notas agendadas, para conferência nos testes

// Parciais: [múltiplo da frequência, amplitude, duração em s]
const TIMBRES = {
  corda: { tipo: "triangle", ataque: 0.006, parciais: [[1, 0.5, 1.1], [2, 0.18, 0.7], [3, 0.07, 0.4]] },
  madeira: { tipo: "sine", ataque: 0.002, parciais: [[1, 0.6, 0.42], [3.93, 0.2, 0.12], [9.2, 0.05, 0.05]] },
  sino: { tipo: "sine", ataque: 0.004, parciais: [[1, 0.45, 1.0], [2.76, 0.12, 0.5], [5.4, 0.04, 0.25]] },
};

const ganhoAlvo = () => (pref().mudo ? 0 : pref().volume * 0.6);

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

function silenciar(voz) {
  for (const o of voz.osc) { try { o.stop(); } catch { /* já parou */ } }
}

/** Cancela só o que ainda não começou a soar (pausa, salto, troca de velocidade). Devolve as vozes caladas. */
export function cancelarFuturas() {
  const caladas = [];
  if (!ctx) return caladas;
  for (const v of vozes) {
    if (v.em <= ctx.currentTime || v.calada) continue;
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
