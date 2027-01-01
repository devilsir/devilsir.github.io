import {researchAssignmentBonus} from './routines.js';
import {calendarDay,operationalNow,migrateCalendar} from './calendar.js';
import {dailyCivic} from './civic.js';
// Laço da simulação: relógio separado do FPS, passo de 1 hora, rotinas diárias e mensais.
import {sampleHudMetrics} from './hud-metrics.js';
import { TECH, TECHMAP } from '../data/research.js';
import { GOALS, CHALLENGES, MODES } from '../data/market.js';
import { activeCatalog,syncModelLifecycle } from './model-lifecycle.js';
import { trainingAllocations } from './training-allocation.js';
import { rnd, rr, uid, post, can, no, yes, note, emit, has, now, day, clamp, sum, inflation, on, DAY } from './core.js';
import { tickInfra, dailyInfra, layout, dailyHardwareReleases } from './infra.js';
import { tickWork, dailyStaff, dailyOffers, deptPower, monthlyApis } from './work.js';
import { tickTraining, tickPost, tickContinuous, prepareContinuous, dailyData,dailyDataReleases, dailyModels } from './lab.js';
import { tickProducts, dailyProducts, dailyDeals, tickSales, dailyRivals, onTaskDone, currentUsers } from './market.js';
import { dailyEvents, dailySociety, hourlySociety } from './society.js';
import { dailyAgua } from './agua.js';
import { dailyGeo } from './geo.js';
import { dailyFinance, monthly, snapshot, valuation } from './finance.js';
import { hosting, cloudPrice } from './compute.js';
import { CLOUD } from '../data/hardware.js';
import { MISSIONS, ACH } from './missions.js';
import { dailySecurity, facilities } from './security.js';
import { dailyBenchmarks } from './benchmarks.js';

on('taskdone', onTaskDone);

// ---------- pesquisa
export const labLevel = S => { const L = S.sites.filter(s => !s.building).map(s => layout(S, s)); return sum(L, l => l.lab) + sum(L, l => l.holo); };
export const researchRate = S => (2 + deptPower(S, 'pesquisa', 'pes') * 1.6 + deptPower(S, 'modelos', 'ml') * .3 + labLevel(S) * .6) * (S.specBonus.pesquisa || 1) * (has(S, 'colab') ? 1.15 : 1)*(1+researchAssignmentBonus(S));
export function startResearch(S, id) {
  const T = TECHMAP[id]; if (!T || has(S, id)) return no('Indisponível.'); if (T.req.some(r => !has(S, r))) return no('Conclua os pré-requisitos.'); if ((T.lab || 0) > labLevel(S)) return no(`Requer laboratório nível ${T.lab} (bancadas de pesquisa ou mesas holográficas).`);
  if (S.research.active) return no('Já há uma pesquisa em andamento.'); const c = Math.round(T.cost * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.');
  post(S, 'pesquisa', -c); S.research.active = { id, pts: 0, setback: 0 }; return yes(`Pesquisa iniciada: ${T.n}.`);
}
export const cancelResearch = S => { S.research.active = null; return yes('Pesquisa cancelada (o investimento não volta).'); };
function dailyResearch(S) {
  const a = S.research.active; if (!a) return; const T = TECHMAP[a.id], r = researchRate(S);
  if (rnd(S) < .02 * (labLevel(S) ? .6 : 1) * (sum(S.sites.map(s => layout(S, s).holo)) ? .5 : 1) / (1 + .65 * facilities(S).experiment)) { const lost = a.pts * .2; a.pts -= lost; a.setback++; note(S, 'ruim', `${T.n}: um experimento falhou e parte do caminho precisou ser refeita.`, 'pesquisa'); }
  a.pts += r; if (rnd(S) < .015) { a.pts += T.pts * .25; note(S, 'bom', `${T.n}: descoberta inesperada acelerou a pesquisa!`, 'pesquisa'); }
  if (a.pts >= T.pts) { S.research.done.push(a.id); S.research.active = null; S.research.log.unshift({ h: S.hour, id: a.id }); note(S, 'bom', `Pesquisa concluída: ${T.n}. ${T.u}`, 'pesquisa'); emit('sfx', 'success'); emit('tech', a.id); }
}
export function publishPaper(S) {
  if (!S.research.log.length || (S.lastPaper && S.hour - S.lastPaper < 60 * 24)) return no('É preciso uma pesquisa nova desde a última publicação (intervalo de 60 dias).');
  S.lastPaper = S.hour; S.research.pubs++; S.rep.transp = clamp(S.rep.transp + 4, 0, 100); for (const r of Object.values(S.society)) r.groups.pesquisadores.tmp += 4;
  for (const r of S.rivals) r.q = (r.q || 1) * 1.003; return yes('Artigo publicado: transparência e prestígio sobem. Os concorrentes também aprendem com ele.');
}
export function licenseTech(S, id) { if (!has(S, id)) return no('Tecnologia não dominada.'); if ((S.licensed || []).includes(id)) return no('Já licenciada.'); (S.licensed ||= []).push(id); const v = Math.round(TECHMAP[id].cost * 1.4 * inflation(S)); post(S, 'licencas', v); return yes(`Licença vendida por US$ ${v}.`); }

// ---------- laço
function hourly(S) {
  S._cp = {}; for (const c of CLOUD) if (S.cloud.some(x => x.gpu === c.gpu)) S._cp[c.gpu] = cloudPrice(S, c.gpu);
  S._host = null; const H = hosting(S); for (const k in H) H[k].used = 0;
  tickInfra(S, deptPower(S, 'infra', 'inf') + S.agents.filter(a => a.role === 'infra').length * .3);
  syncModelLifecycle(S); tickWork(S); tickProducts(S); tickSales(S); prepareContinuous(S);const alloc=trainingAllocations(S);tickTraining(S,alloc);tickPost(S,alloc);tickContinuous(S,alloc);hourlySociety(S);
  let used = 0, cap = 0; for (const k in H) { used += H[k].used || 0; cap += H[k].cap; } S.stat.inferUse = cap ? used / cap : 0;
  for (const s of S.sites) for (const v of s.servers) if (v.role === 'inf') { const h = H[v.model]; v.util = h?.cap ? clamp((h.used || 0) / h.cap, 0, 1) : 0; }
  for (const c of S.cloud) if (c.role === 'inf') { const h = H[c.model]; c.util = h?.cap ? clamp((h.used || 0) / h.cap, 0, 1) : 0; }
}
function daily(S) {
  dailyInfra(S); dailyAgua(S); dailyGeo(S); dailyStaff(S); dailyOffers(S); dailyData(S); dailyModels(S); dailyProducts(S); dailyDeals(S); dailyCivic(S); dailySociety(S); dailyResearch(S); dailyBenchmarks(S); dailySecurity(S); S.stat.users=currentUsers(S); dailyFinance(S);
  S.marketing = Math.max(0, S.marketing * .96); for (const p of S.products) p.mk = (p.mk || 0) * .95;
  S.stat.devs = sum(S.models.filter(m => m.published && m.access.includes('pesos')), m => m.dl || 0) / 1000;
  S.stat.hype = clamp((S.stat.hype || 1) + (1 - (S.stat.hype || 1)) * .02, .8, 1.3);
  snapshot(S); S.stat.valuation = valuation(S); checkMissions(S); checkEnd(S);
}
/** Avança n horas de simulação. A interface chama isto com base no tempo real × velocidade. */
export function step(S, hours = 1) {
  if (!S.over) updateMissions(S);
  const calendar=migrateCalendar(S);
  for (let i = 0; i < hours && !S.over; i++) {
    S.hour++;
    const dcal=calendarDay(S);if(calendar.lastDay!==dcal){calendar.lastDay=dcal;dailyEvents(S);dailyHardwareReleases(S);dailyDataReleases(S);dailyRivals(S);}
    sampleHudMetrics(S); hourly(S); S.stat.users=currentUsers(S);
    if (S.hour % 24 === 0) daily(S); else updateMissions(S);
    const d = new Date(operationalNow(S)); if (d.getUTCDate() === 1 && d.getUTCHours() === 0) { monthlyApis(S); monthly(S); }
  }
}
/** Progresso offline: limitado e equilibrado (máx. 8 h reais → até 7 dias de jogo, com eficiência menor) */
export function offline(S, ms) {
  const hrs = Math.min(8, ms / 36e5); if (hrs < .05 || S.over || S.clockPaused===true) return null; const game = Math.min(7 * 24, Math.floor(hrs * 21)), c0 = S.cash, u0 = S.stat.users;
  const autoWas = S.flow.auto; S.flow.auto = true; step(S, game); S.flow.auto = autoWas;
  return { real: hrs, game, cash: S.cash - c0, users: S.stat.users - u0 };
}

export function updateMissions(S) {
  if (S.over) return;
  const done = new Set(S.missions.done), completed = [];
  for (const m of MISSIONS) {
    if (done.has(m.id) || !m.ok(S)) continue;
    done.add(m.id);
    completed.push(m);
  }
  const next = MISSIONS.findIndex(m => !done.has(m.id));
  S.missions.cur = next < 0 ? MISSIONS.length : next;
  if (!completed.length) return;
  S.missions.done = [...done];
  for (const m of completed) {
    if (m.prize) post(S, 'investidores', m.prize);
    note(S, 'bom', `Missão concluída: ${m.t}${m.prize ? ` (+US$ ${m.prize} de apoio)` : ''}.`, 'missoes');
    emit('mission', m);
  }
  emit('sfx', 'success');
}
function checkMissions(S) {
  updateMissions(S);
  for (const a of ACH) if (!S.ach.includes(a.id) && a.ok(S)) { S.ach.push(a.id); note(S, 'bom', `Conquista: ${a.n}.`, 'missoes'); emit('ach', a); }
}
function checkEnd(S) {
  if (S.mode === 'desafio') { const C = CHALLENGES.find(c => c.id === S.challenge), d = day(S); if (!C) return; const ok = C.test(S); if (ok && !C.endOnly) { S.over = 'vitoria'; note(S, 'bom', `Desafio vencido: ${C.n}!`); } else if (d >= C.days) S.over = ok ? 'vitoria' : 'derrota'; }
  else if (!S.goalDone && GOALS[S.goal].get(S) >= 1) { S.goalDone = S.hour; note(S, 'bom', `Objetivo alcançado: ${GOALS[S.goal].n}! Você pode continuar jogando.`); emit('goal'); }
}
export const marketModels = activeCatalog;
export function doMarketing(S, v, pid) { v = Math.round(v); if (!can(S, v)) return no('Caixa insuficiente.'); post(S, 'marketing', -v); const p = S.products.find(x => x.id === pid); if (p) p.mk = (p.mk || 0) + Math.log10(1 + v / 1000) * 3; return yes('Campanha no ar: mais visibilidade por algumas semanas.'); }
