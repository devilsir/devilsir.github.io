import {timeAt,calendarDay,eventAge} from './calendar.js';
import { addNotification } from './notifications.js';
// Base da simulação: tempo, aleatoriedade reproduzível, índices econômicos, lançamentos contábeis.
// O estado S é um objeto JSON puro. Chaves iniciadas por "_" são cache e não vão para o save.
import { REGIONS } from '../data/regions.js';
import { GEO } from '../data/geo.js';

export const HOUR = 3600e3, DAY = 24 * HOUR;
export const now = timeAt;
export const day = S => Math.floor(S.hour / 24);
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sum = (a, f = x => x) => { let t = 0; for (const x of a) t += f(x); return t; };
export const sig = x => 1 / (1 + Math.exp(-x));

export function rnd(S) { // mulberry32: mesma semente, mesma história
  let t = S.rng = (S.rng + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
export const rr = (S, a, b) => a + rnd(S) * (b - a);
export const pick = (S, arr) => arr[Math.floor(rnd(S) * arr.length)];
export const uid = (S, p = 'i') => p + (S.nextId++).toString(36);

// ---------- barramento de eventos (interface, som e mundo 3D escutam)
const subs = {};
export const on = (t, f) => { (subs[t] ||= []).push(f); };
export const emit = (t, d) => { for (const f of subs[t] || []) f(d); };

export function note(S, kind, text, link, details = {}) { // kind: bom | ruim | info | alerta
  addNotification(S, kind, text, link, details.tab, details.site);
  S.log.unshift({ h: S.hour, k: kind, x: text, l: link });
  if (S.log.length > 160) S.log.length = 160;
  emit('note', { kind, text, link });
}

// ---------- contabilidade
export const CATS = {
  encomendas: ['Encomendas', 1], assinaturas: ['Assinaturas', 1], api: ['API vendida', 1], contratos: ['Contratos corporativos', 1], capacidade: ['Aluguel de GPUs', 1], licencas: ['Licenciamento', 1], calor: ['Venda de calor', 1], revenda: ['Revenda de equipamentos', 1, 'cap'],
  salarios: ['Salários', 0], predios: ['Aluguel de imóveis', 0], energia: ['Energia', 0], agua: ['Água', 0], nuvem: ['GPUs em nuvem', 0], apis: ['APIs contratadas', 0], planos: ['Planos de aplicativo', 0], dados: ['Dados', 0], pesquisa: ['Pesquisa', 0], marketing: ['Marketing', 0], suporte: ['Operação de suporte', 0], manutencao: ['Manutenção', 0], rh: ['Seleção e formação', 0], social: ['Programas sociais', 0], multas: ['Multas e indenizações', 0], juros: ['Juros', 0], impostos: ['Impostos', 0], logistica: ['Frete e importação', 0],
  sandbox: ['Ajustes de caixa (sandbox)', 1, 'fin'],
  hardware: ['Compra de hardware', 0, 'cap'], obras: ['Obras e módulos', 0, 'cap'], emprestimo: ['Empréstimos (entrada/amortização)', 1, 'fin'], investidores: ['Aportes de investidores', 1, 'fin'],
};
export function post(S, cat, v) {
  if (!Number.isFinite(v) || !v) return;
  if (v < 0 && sandboxUnlimited(S) && S.cash + v < 0) post(S, 'sandbox', -(S.cash + v));
  S.cash += v; S.month[cat] = (S.month[cat] || 0) + v; S.today[cat] = (S.today[cat] || 0) + v;
  if (!CATS[cat][2]) S.stat.profitTotal += v;
  if (CATS[cat][2] === 'cap') S.assets = Math.max(0, S.assets - v);
}
export const MAX_SANDBOX_CASH = 1e12;
export const sandboxUnlimited = S => S.mode === 'sandbox' && S.sandbox?.unlimited === true;
export const can = (S, v) => Number.isFinite(v) && (sandboxUnlimited(S) || S.cash >= v);
export function setSandboxCash(S, value) {
  if (S.mode !== 'sandbox') return no('Somente no sandbox.');
  if (!Number.isFinite(value) || value < 0 || value > MAX_SANDBOX_CASH) return no('Informe um caixa entre US$ 0 e US$ 1 trilhão.');
  post(S, 'sandbox', Math.round(value) - S.cash); S.bankrupt = 0;
  return yes('Caixa do sandbox atualizado.');
}
export function setSandboxUnlimited(S, value) {
  if (S.mode !== 'sandbox') return no('Somente no sandbox.');
  S.sandbox = { ...S.sandbox, unlimited: value === true };
  if (sandboxUnlimited(S) && S.cash < 0) setSandboxCash(S, 0);
  return yes(sandboxUnlimited(S) ? 'Recursos ilimitados ativados.' : 'Recursos ilimitados desativados.');
}
export const no = msg => ({ ok: false, msg });
export const yes = (msg, extra) => ({ ok: true, msg, ...extra });

// ---------- índices de acontecimentos: 1 = normal
export function envelope(S, e) {
  const t = eventAge(S,e); if (t < 0 || t > e.dur) return 0;
  const up = e.ramp ? Math.min(1, (t + 1) / e.ramp) : 1, tail = e.dur * .35, dn = t > e.dur - tail ? (e.dur - t) / tail : 1;
  return up * Math.max(0, dn) * (e.int ?? 1);
}
let cache = { S: null, d: -1, n: -1, m: new Map() };
export function idx(S, name, reg) {
  const d = calendarDay(S)+':'+day(S);
  if (cache.S !== S || cache.d !== d || cache.n !== S.events.length) cache = { S, d, n: S.events.length, m: new Map() };
  const key = name + (reg || ''); let v = cache.m.get(key); if (v !== undefined) return v;
  const soma = name === 'tempUp' || name === 'oni'; v = soma ? 0 : 1; const R = REGIONS[reg];
  for (const e of S.events) {
    const f = e.fx?.[name]; if (f === undefined) continue;
    if (e.region && e.region !== reg) continue;
    let x = envelope(S, e);
    if (e.reg === 'hormuz') x *= R ? R.hormuz : .7;
    if (e.reg === 'suez' || e.reg === 'panama' || e.reg === 'malaca') x *= R ? GEO[reg][e.reg] : .4;
    if (e.reg === 'ctrl') x *= R ? .25 + R.ctrl * 3 : .4;
    if (soma) v += f * x; else v *= 1 + (f - 1) * x;
  }
  if (S.econ[name]) v *= S.econ[name];
  cache.m.set(key, v); return v;
}
export const trendOn = (S, t) => { let x = 0; for (const e of S.events) if (e.trend === t) x += envelope(S, e); return Math.min(1.5, x); };
export const inflation = S => 1 + .032 * (now(S)-S.start) / (8760*HOUR);

const TS = s => Date.parse(s);
// Régua de exigência do mercado (simulada): nota média esperada pelos clientes ao longo do tempo
const FR = [[TS('2022-11-01'), 40], [TS('2023-03-20'), 50], [TS('2023-12-15'), 57], [TS('2024-06-25'), 65], [TS('2025-02-01'), 71], [TS('2025-08-10'), 77], [TS('2026-09-05'), 86], [TS('2026-12-22'), 89], [TS('2030-01-01'), 96]];
export function frontier(S) {
  const t = now(S); if (t <= FR[0][0]) return FR[0][1];
  for (let i = 1; i < FR.length; i++) if (t < FR[i][0]) return lerp(FR[i - 1][1], FR[i][1], (t - FR[i - 1][0]) / (FR[i][0] - FR[i - 1][0]));
  return 96;
}
export const growth = S => clamp(sig((now(S) - TS('2025-02-01')) / (DAY * 230)) * 1.02, .02, 1); // adoção em S do mercado
export const has = (S, t) => S.research.done.includes(t);
export const spec = (S, k) => S.specBonus[k];
export const fmtDate = t => new Date(t).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
