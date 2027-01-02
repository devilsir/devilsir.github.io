import {sandboxFlag} from './sandbox.js';
import {calendarDuration} from './calendar.js';
// Água: nível do manancial por região, racionamento, outorga, fontes e reservatórios.
import { REGIONS } from '../data/regions.js';
import { GEO, FONTES_AGUA, ESTAGIOS, porteDe } from '../data/geo.js';
import { chuvaPacifico } from './clima.js';
import { post, can, no, yes, note, emit, now, clamp, sum, idx, inflation, DAY } from './core.js';

export const nivel = (S, r) => S.society[r]?.res ?? 75;
export const estagio = (S, r) => { const n = nivel(S, r); return n < 18 ? 3 : n < 30 ? 2 : n < 45 ? 1 : 0; };
export const fonteDe = st => FONTES_AGUA[st.agua?.fonte] || FONTES_AGUA.rede;
/** Nível para onde o manancial tende: clima da região, estação do ano, secas e o que você retira */
export function alvoManancial(S, r) {
  const R = REGIONS[r], doy = (now(S) / DAY) % 365.25, est = Math.cos(2 * Math.PI * (doy - 60) / 365.25) * (R.south ? 1 : -1) * 5;
  return clamp(96 - R.stress * 46 + est + chuvaPacifico(S, r) * 15 - (idx(S, 'agua', r) - 1) * 52 - retirada(S, r) * .02 * (.3 + R.stress), 4, 100);
}
/** m³/dia retirados do manancial, ponderados pela fonte */
export const retirada = (S, r) => sum(S.sites.filter(s => s.region === r && !s.building), s => (s.live.yW || 0) * fonteDe(s).man);
/** Água consumida com o peso social da fonte */
export const pesoSocial = (S, r) => sum(S.sites.filter(s => s.region === r && !s.building), s => (s.live.yC || 0) * fonteDe(s).soc);

/** Outorga diária da instalação (m³/dia) antes e depois do racionamento */
export const outorga = st => (porteDe(st)?.agua || 6) + (st.agua?.extra || 0);
export function liberada(S, st) {
  const k = st.agua?.fonte || 'rede', e = estagio(S, st.region); let f = ESTAGIOS[e].f; if (k === 'dessal') f = 1; else if (k === 'reuso') f = e === 3 ? .85 : 1; else { if (S.protec?.clima) f = Math.min(1, f + .2); if (st.agua?.corte > S.hour) f *= .6; }
  return outorga(st) * f;
}
/** m³ que podem ser usados nesta hora: a cota do dia, com folga para picos, mais o reservatório */
export function disponivel(S, st, L) { const q = st.live, dia = liberada(S, st); return { rede: Math.max(0, Math.min(dia / 24 * 1.8, dia - q.dW)), tanque: L.tank ? Math.min(q.tank || 0, L.tank) : 0 }; }
/** Registra o uso da hora, enche o reservatório com a sobra e devolve custo e energia extra (kW) */
export function usar(S, st, L, wdm, d) {
  const q = st.live, F = fonteDe(st), daRede = Math.min(wdm, d.rede), doTanque = Math.max(0, wdm - daRede); let cap = daRede;
  if (L.tank) { q.tank = clamp((q.tank || 0) - doTanque, 0, L.tank); const enche = Math.min(L.tank - q.tank, (d.rede - daRede) * .5, L.tank / 48); if (enche > 0) { q.tank += enche; cap += enche; } } else q.tank = 0;
  const e = estagio(S, st.region), pr = REGIONS[st.region].agua * idx(S, 'agua', st.region) * F.mult * (F === FONTES_AGUA.rede ? ESTAGIOS[e].p : 1); post(S, 'agua', -cap * pr);
  return { cap, kw: cap * (F.kwh || 0) };
}

export function dailyAgua(S) {
  for (const r in S.society) {
    const soc = S.society[r], antes = estagio(S, r); soc.res = nivel(S, r) + (alvoManancial(S, r) - nivel(S, r)) * .04; const e = estagio(S, r), aqui = S.sites.some(s => s.region === r && !s.building);
    if (e !== antes) { if (aqui) note(S, e > antes ? 'alerta' : 'bom', e > antes ? `Manancial (${REGIONS[r].n}) em ${soc.res.toFixed(0)}%: ${ESTAGIOS[e].n.toLowerCase()}${e > 1 ? `. Torres na rede pública recebem ${Math.round(ESTAGIOS[e].f * 100)}% da outorga` : ''}.` : `Manancial (${REGIONS[r].n}) se recupera: ${ESTAGIOS[e].n.toLowerCase()}.`, 'construir'); emit('clima', r); }
    if (aqui) { (soc.resH ||= []).push(+soc.res.toFixed(1)); if (soc.resH.length > 180) soc.resH.shift(); }
  }
  for (const st of S.sites) if (st.agua?.obra && st.agua.obra.ate <= S.hour) { st.agua.fonte = st.agua.obra.k; st.agua.obra = null; note(S, 'bom', `${st.name}: água agora vem de ${fonteDe(st).n.toLowerCase()}.`, 'construir'); emit('site', st.id); }
}

// ---------- ações
const escala = st => Math.sqrt(outorga(st) / 60);
export const custoFonte = (S, st, k) => Math.round(FONTES_AGUA[k].custo * clamp(escala(st), .5, 6) * inflation(S) * S.diff.cost);
export function setFonte(S, st, k) {
  const F = FONTES_AGUA[k]; if (!F || st.type !== 'datacenter') return no('Só em datacenters.'); st.agua ||= {}; if ((st.agua.fonte || 'rede') === k) return no('Esta já é a fonte atual.'); if (st.agua.obra) return no('Já há uma obra de abastecimento em andamento.');
  if (k === 'dessal' && !GEO[st.region].costa) return no('Dessalinização exige litoral.'); if (k === 'poco' && estagio(S, st.region) >= 2) return no('Novos poços estão suspensos durante o racionamento.');
  const c = custoFonte(S, st, k); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'obras', -c); const G = S.society[st.region].groups; if (k === 'poco') { G.comunidade.tmp -= 7; G.ambientalistas.tmp -= 6; } if (k === 'reuso') { G.comunidade.tmp += 8; G.ambientalistas.tmp += 8; }
  if(sandboxFlag(S,'instantConstruction')){st.agua.fonte=k;st.agua.obra=null;emit('site',st.id);return yes(F.n+' instalado.');}
  st.agua.obra = { k, ate: S.hour + F.dias * 24 }; return yes(F.dias ? `Obra iniciada: ${F.n.toLowerCase()} em ${calendarDuration(F.dias*24)}.` : `${F.n} a partir do próximo ciclo operacional.`);
}
export const custoOutorga = (S, st) => Math.round(260 * (porteDe(st)?.agua || 6) * inflation(S) * S.diff.cost);
export function pedirOutorga(S, st) {
  if (st.type !== 'datacenter') return no('Só em datacenters.'); const base = porteDe(st).agua, R = S.society[st.region]; st.agua ||= {}; if ((st.agua.extra || 0) >= base * 2) return no('O órgão gestor não amplia mais esta outorga.');
  if (fonteDe(st).man > .5 && estagio(S, st.region) >= 1) return no('Pedido negado: o manancial está baixo. Troque a fonte ou espere a recuperação.'); if (R.groups.comunidade.v < 35) return no('Pedido negado: a audiência pública rejeitou a ampliação.');
  const c = custoOutorga(S, st); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'obras', -c); st.agua.extra = (st.agua.extra || 0) + base * .5; R.groups.comunidade.tmp -= 5 * fonteDe(st).soc; return yes(`Outorga ampliada para ${Math.round(outorga(st))} m³/dia.`);
}
