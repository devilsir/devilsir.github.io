import {normalizeSandbox} from './sandbox.js';
import {normalizeVisualRoutines} from './routines.js';
import {timeAt,migrateCalendar,calendarElapsedDay,calendarDay} from './calendar.js';
import {civicState} from './civic.js';
import {migrateBrands} from './branding.js';
// Persistência: localStorage com versão, cópia de segurança, verificação e migração.
import {initHudMetrics} from './hud-metrics.js';
import { migrateModelVersions } from './model-versions.js';
import { VERSION, S0 } from './state0.js';
import { DIFFS } from '../data/market.js';
import { REGIONS } from '../data/regions.js';
import { realocarLegado } from './niveis.js';
import { GEOPOLITICA } from '../data/geopolitica.js';

const KEY = 'aiidle.slot.', META = 'aiidle.meta';
const strip = (k, v) => k.startsWith('_') ? undefined : v;
export const serialize = S => JSON.stringify({ app: 'AI IDLE', v: VERSION, saved: Date.now(), S }, strip);
function check(o) {
  if (!o || o.app !== 'AI IDLE' || !o.S) throw new Error('Arquivo não reconhecido como save do AI IDLE.');
  const S = o.S; for (const k of ['hour', 'cash', 'sites', 'staff', 'company']) if (!(k in S)) throw new Error(`Save incompleto: falta "${k}".`);
  if (!Number.isFinite(S.cash) || !Number.isFinite(S.hour)) throw new Error('Save corrompido: números inválidos.');
  return migrate(S, o.v || 0);
}
/** Migrações entre versões do formato */
export function migrate(S, v) {
  if (v < 1) { S.v = 1; }
  if (S.mode === 'sandbox') S.sandbox = normalizeSandbox(S.sandbox); else delete S.sandbox;
  S.diff = { ...DIFFS[S.diffKey || 'normal'] }; S.research.pubs ??= 0; S.programs.water ??= 0; S.decisions ??= []; S.stat.devs ??= 0;
  if (v < 2) { S.v = 2; for (const r in S.society) { S.society[r].res ??= Math.max(10, 96 - REGIONS[r].stress * 46); S.society[r].resH ??= []; }
  }
  if (v < 3) { S.v = 3;
    // marcos que já passaram entram no ponto certo da própria duração, sem virar novidade de hoje
    const t = timeAt(S), hoje = Math.floor(S.hour / 24); if (S.mode === 'historico') for (const e of GEOPOLITICA) { const at = Date.parse(e.date), idade = Math.floor((t - at) / 864e5); if (idade < 0 || S.fired[e.id]) continue; S.fired[e.id] = S.hour; if (idade < e.dur && e.fx) S.events.push({ id: e.id, t: e.t, kind: e.kind, d0: hoje - idade,cal0:calendarDay(S)-idade, dur: e.dur, ramp: e.ramp || 1, fx: e.fx, reg: e.reg, region: e.region, int: 1 }); }
  } // marcos novos da campanha
  S.protec ??= { carga: 0, chips: 0, clima: 0, lic: 0 };
  for (const st of S.sites) { if (st.type === 'datacenter') { st.porte ??= 'regional'; if (!st.agua) { const torres = st.mods.filter(m => m.t === 'torre').length; st.agua = { fonte: 'rede', extra: Math.max(0, torres * 42 - 60) }; } }  st.live = { ...S0.site('x', st.type, st.region).live, ...st.live }; realocarLegado(st); st._l = null; }
  migrateModelVersions(S);initHudMetrics(S);migrateBrands(S);civicState(S);
  migrateCalendar(S);normalizeVisualRoutines(S);S.v=VERSION;
  return S;
}
export const parse = txt => check(JSON.parse(txt));
export function save(S, slot = 'auto') {
  const txt = serialize(S), k = KEY + slot;
  try { const old = localStorage.getItem(k); if (old) localStorage.setItem(k + '.bak', old); localStorage.setItem(k, txt); const m = meta(); m[slot] = { t: Date.now(), name: S.company.name, day: calendarElapsedDay(S), date: timeAt(S), mode: S.mode, cash: S.cash }; localStorage.setItem(META, JSON.stringify(m)); return true; }
  catch (e) { console.warn('Falha ao salvar', e); return false; }
}
export function load(slot = 'auto') {
  const k = KEY + slot;
  for (const key of [k, k + '.bak']) { const t = localStorage.getItem(key); if (!t) continue; try { const S = parse(t); if (key !== k) console.warn('Save principal corrompido: cópia de segurança restaurada.'); return { S, saved: JSON.parse(t).saved, restored: key !== k }; } catch (e) { console.warn('Save ilegível', key, e); } }
  return null;
}
export const meta = () => { try { return JSON.parse(localStorage.getItem(META)) || {}; } catch { return {}; } };
export function remove(slot) { localStorage.removeItem(KEY + slot); localStorage.removeItem(KEY + slot + '.bak'); const m = meta(); delete m[slot]; localStorage.setItem(META, JSON.stringify(m)); }
export function download(S) { const b = new Blob([serialize(S)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `aiidle-${S.company.name.replace(/\W+/g, '_')}-dia${calendarElapsedDay(S)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

