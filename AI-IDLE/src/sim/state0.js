import {normalizeSandbox} from './sandbox.js';
import {cleanBrand} from '../data/branding.js';
// Criação do estado inicial de uma partida.
import { REGIONS } from '../data/regions.js';
import { SITE_TYPES } from '../data/hardware.js';
import { PORTES } from '../data/geo.js';
import { ROLES, SK, FIRST, LAST, EDU, TRAITS } from '../data/people.js';
import { SPECS, DIFFS, RIVALS, CHALLENGES } from '../data/market.js';
import { FORECAST_END } from '../data/market-expansion.js';
import { TECH } from '../data/research.js';
import { rnd, rr, pick, uid, clamp, MAX_SANDBOX_CASH } from './core.js';

export const VERSION = 4;
export const S0 = {
  site(id, type, region, name, porte = 'regional') {
    const T = type === 'datacenter' ? PORTES[porte] : SITE_TYPES[type];
    return { id, type, region, name, ...(type === 'datacenter' ? { porte, agua: { fonte: 'rede', extra: 0 } } : {}), w: T.w, h: T.h, mods: [], servers: [], mailbox: [], building: 0, energy: { type: 'spot', price: 0, until: 0 }, hist: [], live: { room: 23, it: 0, tot: 0, pue: 0, thr: 1, out: 0, hot: 0, bat: 0, dW: 0, dC: 0, dE: 0, dI: 0, dT: 0, dG: 0, peak: 0, yE: 0, yW: 0, yC: 0, yG: 0, price: 0, amb: 20, heat: 0, cool: 0, sun: 0, powered: true, tank: 0, wue: 0, yWue: 0, seco: 0 } };
  },
};
export function makePerson(S, role, lvl = 1, kind = 'fixo') {
  const R = ROLES[role], sk = {}, exp = clamp(Math.round(rr(S, 0, 5) + lvl * rr(S, 1, 5)), 0, 30);
  for (const k in SK) sk[k] = Math.round(clamp((R.sk[k] || rr(S, 4, 16)) * rr(S, .72, 1.02) + exp * (R.sk[k] ? 1.5 : .3), 3, 98));
  const main = Math.max(...Object.keys(R.sk).map(k => sk[k]));
  return { id: uid(S, 'p'), n: `${pick(S, FIRST)} ${pick(S, LAST)}`, role, sk, exp, edu: pick(S, EDU), trait: pick(S, Object.keys(TRAITS)), sal: Math.round(R.sal * (.62 + main / 130) * (kind === 'temp' ? 1.3 : kind === 'terceiro' ? 1.12 : 1) / 50) * 50, dept: R.dept, energy: 90, mood: 74, kind, until: kind === 'temp' ? 120 : 0, xp: 0, lvl: 1, look: [Math.floor(rnd(S) * 6), Math.floor(rnd(S) * 6), Math.floor(rnd(S) * 5)], task: null, since: S.hour };
}
const GROUPS = ['comunidade', 'trabalhadores', 'artistas', 'ambientalistas', 'pesquisadores', 'reguladores'];

export function newGame(o = {}) {
  const ch = o.mode === 'desafio' ? CHALLENGES.find(c => c.id === o.challenge) || CHALLENGES[0] : null;
  const D = DIFFS[o.diff] || DIFFS.normal, sp = SPECS[o.spec] ? o.spec : 'agentes', reg = ch?.region || (REGIONS[o.region] ? o.region : 'br');
  const sandbox = o.mode === 'sandbox';
  const chosenDate = typeof o.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.startDate) ? Date.parse(o.startDate) : NaN;
  const start = sandbox ? (Number.isFinite(chosenDate) ? clamp(chosenDate, Date.parse('2022-12-01'), Date.parse(FORECAST_END)) : Date.parse('2024-01-01')) : Date.parse(ch?.start || '2022-12-01');
  const initialCash = sandbox ? (Number.isFinite(o.cash) ? Math.round(clamp(o.cash, 0, MAX_SANDBOX_CASH)) : 200000) : Math.round(ch?.cash ?? o.cash ?? D.cash);
  const S = {
    v: VERSION, seed: (o.seed ?? Math.floor(Math.random() * 1e9)) | 0, rng: 0, nextId: 1, start, hour: 8,calendar:{anchorHour:8,lastDay:null}, mode: o.mode || 'historico', challenge: ch?.id || null, diffKey: DIFFS[o.diff] ? o.diff : 'normal', diff: { ...D }, goal: o.goal || 'valor',
    company: { name: (o.name || 'Aurora IA').slice(0, 28), ...cleanBrand(o), region: reg, spec: sp }, specBonus: { ...SPECS[sp].bonus },
    cash: initialCash, ...(sandbox ? { sandbox: normalizeSandbox(o.sandbox||o) } : {}), assets: 0, month: {}, today: {}, months: [], hist: [], loans: [], equity: 1, log: [], notifications: [], notificationSeq: 0, news: [], events: [], fired: {}, econ: { infl: 1, energia: 1, juros: 1 },
    rep: { trust: 50 + (SPECS[sp].bonus.trust || 0), green: 50, transp: 45 }, stat: { valuation: 0, users: 0, profitTotal: 0, placed: 0, failures: 0, overheats: 0, jobsOk: 0, jobsBad: 0, tokIn: 0, tokOut: 0, incidents: 0, gpuOcc: .5, agentsCost: 0, kwIT: 0 }, tot: { kwh: 0, wd: 0, wc: 0, co2: 0 },
    hudMetrics:{since:8,hours:[]},staff: [], pool: [], agents: [], tasks: [], offers: [], flow: { rounds: 3, budget: 60, timeout: 45, approve: false, who: { plano: 'qualquer', fazer: 'qualquer', testar: 'qualquer', revisar: 'qualquer' }, auto: false }, reuse: 0,
    subs: [], apis: {}, spentTok: {}, sites: [], stock: [], inventory: [], orders: [], sold: {}, cloud: [], datasets: [], models: [], trainings: [], products: [], deals: [], dealOffers: [], rivals: [], research: { done: [], active: null, pts: 0, log: [], pubs: 0 }, society: {}, programs: { requal: 0, criadores: 0, relatorio: 0, water: 0 }, protec: { carga: 0, chips: 0, clima: 0, lic: 0 }, marketing: 0,
    missions: { done: [], cur: 0 }, ach: [], tips: {}, decisions: [], over: null, bankrupt: 0,
  };
  S.rng = S.seed;
  for (const r in REGIONS) { const g = {}; for (const k of GROUPS) g[k] = { v: clamp(REGIONS[r].accept + rr(S, -6, 6) + (k === 'reguladores' ? 2 : 0), 20, 85), tmp: 0, why: [] }; S.society[r] = { groups: g, protests: [], comp: 0, water: 0, hist: [], res: clamp(96 - REGIONS[r].stress * 46 + rr(S, -4, 4), 10, 100), resH: [] }; }
  if (ch?.tense) for (const g of Object.values(S.society[reg].groups)) g.v = 26;
  for (const r of RIVALS) S.rivals.push({ id: r.id, q: r.q, ver: 1, trust: r.trust, mom: 1 });
  // sala inicial: 1 estação, 1 bancada e o quadro elétrico
  const st = S0.site('s0', 'escritorio', reg, 'Sede'); const add = (t, x, y, r = 0) => st.mods.push({ id: uid(S, 'm'), t, x, y, r });
  add('mesa', 3, 3); add('mesa', 6, 3); add('bancada', 1, 1); add('planta', 8, 6); S.sites.push(st);
  const f = makePerson(S, 'fundador', 2); f.n = (o.founder || 'Você').slice(0, 24); f.sal = 0; f.mood = 85; S.staff.push(f);
  S.pool = []; if (ch?.unlock) S.research.done.push(...ch.unlock);
  if (sandbox && S.sandbox.allTech) S.research.done = TECH.map(t => t.id);
  if (SPECS[sp].bonus.data) S.datasets.push({ id: uid(S, 'd'), n: 'Acervo inicial curado', tok: 4, q: .8, dup: .05, div: .6, lic: 'licenciado', risk: 0, pii: 0, contam: 0, mix: { ling: .5, cie: .3, fac: .2 }, work: 0, human: 1 });
  if (ch?.seca) S.society[reg].res = 24;
  if (ch?.terreno || ch?.id === 'calor' || ch?.id === 'dialogo') { const d = S0.site('s1', 'datacenter', reg, 'Terreno do desafio'); S.sites.push(d); }
  return S;
}
