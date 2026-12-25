// =============================================================================
// game/daily.js — Fita do dia: a data decide a semente e duas regras especiais
// (game/mutators.js), iguais para todo mundo naquele dia. Dificuldade Normal.
// Os pontos valem até a primeira morte (ou o final); o recorde de cada dia fica
// neste navegador (localStorage `backrooms.daily`, últimos 30 dias).
// =============================================================================
import { hashText } from './seeds.js';
import { MUT_IDS } from './mutators.js';

const KEY = 'backrooms.daily';

/** Hoje, no relógio de quem joga: "2026-12-24". */
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const dayLabel = (key) => key.split('-').reverse().slice(0, 2).join('/');

export function dailyRules(key = dayKey()) {
  const a = hashText(`regra1|${key}`) % MUT_IDS.length;
  const b = (a + 1 + (hashText(`regra2|${key}`) % (MUT_IDS.length - 1))) % MUT_IDS.length;
  return { key, seedText: `dia ${key}`, mut: [MUT_IDS[a], MUT_IDS[b]] };
}

/** Pontos agora, por parcela. */
export function scoreParts(g) {
  const s = g.stats.run;
  const places = [...g.flags.discovered].filter((id) => id !== 'shelter' && id !== 'lobby').length;
  const clips = g.footage.clips.reduce((n, c) => n + (c.value || 0), 0);
  return [
    ['lugares', places * 120],
    ['gravações', clips],
    ['amigos achados', (g.flags.house?.found?.length || 0) * 200],
    ['fitas perdidas', g.tapes.count * 150],
    ['fugas', (s.escapes || 0) * 30 + (s.echoSeen || 0) * 80],
    ['tempo', Math.min(90, Math.floor(g.time() / 60)) * 8],
  ].filter(([, n]) => n > 0);
}
export const dailyScore = (g) => g.flags.dailyDone ?? scoreParts(g).reduce((n, [, v]) => n + v, 0);

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch (e) {
    return {};
  }
}
export const bestOf = (key = dayKey()) => load()[key] || 0;

/** Fim da contagem (1ª morte ou final). → texto para a tela, ou ''. */
export function finishDaily(g) {
  const key = g.flags.daily;
  if (!key) return '';
  const first = g.flags.dailyDone === undefined;
  const score = (g.flags.dailyDone ??= scoreParts(g).reduce((n, [, v]) => n + v, 0));
  const all = load();
  const best = all[key] || 0;
  if (first && score > best && !g.creative.active) {
    all[key] = score;
    const days = Object.keys(all).sort().slice(-30);
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(days.map((d) => [d, all[d]]))));
    } catch (e) {
      /* sem espaço */
    }
  }
  return `Fita do dia ${dayLabel(key)}: ${score} pontos${first && score > best ? ' · recorde do dia!' : best ? ` · recorde: ${Math.max(best, score)}` : ''}`;
}
