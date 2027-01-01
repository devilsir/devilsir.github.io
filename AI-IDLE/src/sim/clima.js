// Clima: El Niño e La Niña (curva real na campanha, sorteada nos outros modos) e fenômenos sazonais por região.
import { REGIONS } from '../data/regions.js';
import { ONI, PROJECAO, TELE, FENOMENOS } from '../data/clima.js';
import { rnd, rr, post, note, now, clamp, lerp, idx, inflation, DAY } from './core.js';

const PONTOS = [...Object.entries(ONI).flatMap(([a, v]) => v.map((x, m) => [Date.UTC(+a, m, 15), x])).filter(p => p[1] != null), ...PROJECAO.map(([d, v]) => [Date.parse(d), v])], FIM = PONTOS.at(-1);
/** Oscilação sorteada pela semente: ciclos de 2 a 6 anos, com pico perto de dezembro */
function sorteada(S, t) { const y = t / (365.25 * DAY), f = ((S.seed >>> 0) % 997) / 997 * 6.283, s = (p, q) => Math.sin(6.2832 * y / p + q); return (1.25 * s(3.8, f) + .75 * s(2.4, f * 2.3) + .35 * s(5.9, f * .7)) * (.8 + .3 * Math.cos(6.2832 * (y % 1 - .96))); }
/** Anomalia do Pacífico em °C na data t. Na campanha segue a tabela da NOAA; depois, mistura aos poucos com a oscilação */
export function oni(S, t = now(S)) {
  let v; if (S.mode !== 'historico') v = sorteada(S, t); else if (t >= FIM[0]) v = lerp(FIM[1], sorteada(S, t), clamp((t - FIM[0]) / (240 * DAY), 0, 1)); else if (t <= PONTOS[0][0]) v = PONTOS[0][1]; else { let i = 1; while (PONTOS[i][0] < t) i++; const [a, b] = [PONTOS[i - 1], PONTOS[i]]; v = lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }
  return clamp(v + idx(S, 'oni'), -3, 3.4);
}
export function fase(v) { const a = Math.abs(v), n = v > 0 ? 'El Niño' : 'La Niña'; return a < .5 ? { n: 'Neutro', k: 0, f: '' } : { n, k: Math.sign(v), f: a >= 2 ? 'muito forte' : a >= 1.5 ? 'forte' : a >= 1 ? 'moderado' : 'fraco' }; }
/** Desvios da região por causa do Pacífico */
export const tempPacifico = (S, r) => clamp(oni(S) * TELE[r].t, -2, 2), chuvaPacifico = (S, r) => clamp(oni(S) * TELE[r].c, -1.6, 1.6);

/** Chance, por temporada, de cada fenômeno em uma região neste mês */
export function riscos(S, r, t = now(S)) { const m = new Date(t).getUTCMonth() + 1, v = oni(S, t); return FENOMENOS.filter(f => f.onde[r]?.[0].includes(m)).map(f => { const [ms, p, s] = f.onde[r]; return { f, p: clamp(p * (1 + s / p * v), .02, .95), dia: clamp(p + s * v, .02, .95) / (ms.length * 30) }; }); }
/** Sorteia fenômenos do dia nas regiões onde você tem instalação */
export function fenomenosDoDia(S) {
  const r = []; for (const reg of new Set(S.sites.filter(s => !s.building).map(s => s.region))) { if (S.events.some(e => e.tempo && e.region === reg)) continue; for (const q of riscos(S, reg)) if (rnd(S) < q.dia * S.diff.risk) { r.push({ f: q.f, reg }); break; } } return r;
}
/** Prejuízo direto: equipamentos molhados, telhado, energia cortada. O plano de seca e calor reduz bastante */
export function danos(S, f, reg) {
  if (!f.dano) return; for (const st of S.sites) { if (st.region !== reg || st.building) continue; const plano = S.protec?.clima, c = Math.round((st.type === 'datacenter' ? 1400 + S.assets * .0025 : 260) * (plano ? .3 : 1) * rr(S, .6, 1.4) * inflation(S) * S.diff.cost); post(S, 'manutencao', -c); st.live.out = Math.max(st.live.out || 0, Math.round(rr(S, 2, plano ? 6 : 16))); st.live.outN = 0; note(S, 'ruim', `${st.name}: reparos de US$ ${c.toLocaleString('pt-BR')} e energia cortada por algumas horas.${plano ? ' O plano de contingência conteve o pior.' : ''}`, 'construir'); }
}
export const nomeRegiao = r => REGIONS[r].n.split(' · ')[0];
