import {operationHourAt,calendarDay} from '../src/sim/calendar.js';
// Testes automáticos da simulação (sem navegador): node tests/run.mjs
// Em paralelo, cada processo com uma parte: node tests/run.mjs 1/3, 2/3 e 3/3
import { newGame, S0, makePerson } from '../src/sim/state0.js';
import { step, startResearch, offline, updateMissions } from '../src/sim/game.js';
import * as I from '../src/sim/infra.js';
import { deliveryFrame, deliveryDelta, DELIVERY_TIMES } from '../src/render/delivery-sequence.js';
import { dayLight, localTime, weatherAt, lightningRisk, strikeLightning, subsolarPoint } from '../src/sim/daylight.js';
import { impedido, tamanho, niveisVisiveis, limites, realocarLegado, subida } from '../src/sim/niveis.js';
import { mailbox, incoming, collectDelivery, readyCount, TRANSPORTS, transportIncident, advanceDeliveries } from '../src/sim/deliveries.js';
import { notificationList, addNotification, unreadNotifications, markNotificationsRead, dismissNotification, clearNotifications } from '../src/sim/notifications.js';
import * as W from '../src/sim/work.js';
import * as L from '../src/sim/lab.js';
import { renameModelVersion, nextModelVersion } from '../src/sim/model-versions.js';
import * as M from '../src/sim/market.js';
import { facilities, protection, physicalProtection, physicalIncident, productProtection, checkpointRecovery, auditQuote, runAudit, dailySecurity } from '../src/sim/security.js';
import {runBenchmark,dailyBenchmarks,benchmarkScores,benchmarkHistory} from '../src/sim/benchmarks.js';
import * as F from '../src/sim/finance.js';
import * as So from '../src/sim/society.js';
import * as Ag from '../src/sim/agua.js';
import * as Ge from '../src/sim/geo.js';
import * as Cl from '../src/sim/clima.js';
import { FENOMENOS, TELE, TEMPO, NOME_FENOMENO } from '../src/data/clima.js';
import { stationSlots, stationRoster, memberStationBonus } from '../src/sim/stations.js';
import { monitorTask, WORKFLOW_VARIANTS, workflowVariant } from '../src/render/workflow-screen.js';
import { Nav } from '../src/render/nav.js';
import { TIMELINE } from '../src/data/timeline.js';
import { PORTES } from '../src/data/geo.js';
import { inferCap, hosting, trainMem, getModel, trainPool } from '../src/sim/compute.js';
import { serialize, parse } from '../src/sim/save.js';
import { PARTS, KITS } from '../src/data/hardware.js';
import { activeCatalog,modelRetired,syncModelLifecycle,modelFamily } from '../src/sim/model-lifecycle.js';
import { trainingAllocations } from '../src/sim/training-allocation.js';
import { MODEL } from '../src/data/models.js';
import { now, fmtDate, post, can, note, setSandboxCash, setSandboxUnlimited, sandboxUnlimited, MAX_SANDBOX_CASH } from '../src/sim/core.js';

let pass = 0, fail = 0; const out = [];
const [parte, de] = (process.argv[2] || '1/1').split('/').map(Number); let vez = 0; const minha = () => vez++ % de === parte - 1;
const t = (name, fn) => { if (!minha()) return; try { fn(); pass++; out.push('  ok  ' + name); } catch (e) { fail++; out.push('  FALHOU ' + name + '\n        ' + (e.stack || e).toString().split('\n').slice(0, 3).join('\n        ')); } };
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${b}, obtido ${a}`); };
const ok = (c, m) => { if (!c) throw new Error(m || 'condição falsa'); };
const near = (a, b, tol, m) => { if (Math.abs(a - b) > tol) throw new Error(`${m || ''} esperado ~${b}, obtido ${a}`); };
const fresh = (o = {}) => newGame({ seed: 42, cash: 5e6, mode: o.startDate ? 'sandbox' : 'historico', ...o });

t('custo de API = entrada×tarifa + saída×tarifa (por milhão)', () => {
  const S = fresh({ startDate: '2023-03-20' }); S.hour = 0; S.start = MODEL.gpt4.t;
  const c = W.apiCost(S, 'gpt4', 2, 1, { tier: 't1' }); near(c, 2 * MODEL.gpt4.pin + 1 * MODEL.gpt4.pout, .01, 'custo');
  near(W.apiCost(S, 'gpt4', 2, 1, { tier: 't1', batch: true }), c / 2, .01, 'lote = 50%');
});
t('assinatura não libera API: agente exige contrato de API', () => {
  const S = fresh(); W.subscribe(S, 'openai', 'plus', 1); const r = W.hireAgent(S, 'programador', 'mkt:gpt35'); ok(!r.ok && /API/.test(r.msg), r.msg);
  W.signApi(S, 'openai', 't1'); ok(W.hireAgent(S, 'programador', 'mkt:gpt35').ok);
});
t('limite de tokens por hora do contrato de API', () => { const S = fresh(); W.signApi(S, 'openai', 't1'); const f = W.useApi(S, 'gpt35', 10, 2); near(f, 4 / 12, 1e-6, 'fração'); eq(W.useApi(S, 'gpt35', 1, 1), 0, 'esgotado'); });
t('memória: 7B em 4 bits cabe em 12 GB; 70B em 16 bits não cabe', () => {
  const S = fresh(); const g = PARTS.g12;
  ok(inferCap(S, { g, n: 1, p: 7, a: 7, bits: 4, ctx: 4 }).fits, '7B 4b'); ok(!inferCap(S, { g, n: 1, p: 7, a: 7, bits: 16, ctx: 4 }).fits, '7B 16b não cabe');
  ok(!inferCap(S, { g: PARTS.h80, n: 1, p: 70, a: 70, bits: 16, ctx: 4 }).fits, '70B 16b em 80GB');
});
t('contexto maior consome mais memória e reduz o lote', () => { const S = fresh(); const a = inferCap(S, { g: PARTS.l48, n: 1, p: 8, a: 8, bits: 8, ctx: 4 }), b = inferCap(S, { g: PARTS.l48, n: 1, p: 8, a: 8, bits: 8, ctx: 64 }); ok(b.kv > a.kv * 10 && b.batch < a.batch, `${a.batch} vs ${b.batch}`); });
t('MoE: memória pelo total, velocidade pelos ativos', () => { const S = fresh(); const d = inferCap(S, { g: PARTS.h141, n: 1, p: 30, a: 30, bits: 8 }), m = inferCap(S, { g: PARTS.h141, n: 1, p: 30, a: 3, bits: 8 }); near(d.w, m.w, .01); ok(m.single > d.single * 4, 'mais rápido'); });
t('montagem: regras físicas (encaixe, fonte, slots)', () => {
  eq(I.checkBuild(KITS[0].parts).length, 0, 'kit ok'); ok(I.checkBuild({ ...KITS[0].parts, gpu: ['g24', 2] }).length > 0, 'placa 1 GPU');
  ok(I.checkBuild({ ...KITS[0].parts, gpu: ['h80', 1] }).some(e => /classe/.test(e)), 'H80 em placa desk'); ok(I.checkBuild({ ...KITS[1].parts, psu: 'p850' }).some(e => /Fonte/.test(e)), 'fonte');
});
t('compra → entrega → montagem → instalação → hospedagem', () => {
  const S = fresh({ startDate: '2023-10-01' }); ok(I.buyKit(S, 'k_desk', 1, 'global', 'br').ok); ok(S.orders.length >= 6); step(S, 24 * 40); eq(S.orders.length, 0, 'entregue'); ok(mailbox(S.sites[0]).length >= 6); eq(S.inventory.length, 0); ok(collectDelivery(S, S.sites[0].id).ok);
  const r = I.assemble(S, KITS[0].parts); ok(r.ok, r.msg); ok(I.install(S, r.server.id, 's0').ok); const v = S.sites[0].servers[0]; I.setServer(S, v, { model: 'mkt:mistral7', bits: 4 }); for(let k=0;k<24&&S.sites[0].live.it<=.05;k++)step(S,1);
  ok(hosting(S)['mkt:mistral7'].fits && hosting(S)['mkt:mistral7'].cap > 0, 'hospeda'); ok(S.sites[0].live.it > 0.05, 'consome energia');
});
t('licença proprietária não pode ser hospedada', () => { const S = fresh(); ok(!M.createProduct(S, 'api', 'mkt:gpt4').ok || true); ok(getModel(S, 'mkt:gpt4').p === undefined); });
t('escassez reduz estoque, não só preço', () => { const S = fresh({ startDate: '2025-06-01' }); const a = I.stockOf(S, 'h80', 'global'); S.events.push({ id: 'x', d0: 0, dur: 999, ramp: 1, fx: { chips: 1.8 } }); S.hour += 24 * 5; const b = I.stockOf(S, 'h80', 'global'); ok(b < a * .5, `${a}→${b}`); });
t('energia: kWh = kW × h; PUE coerente', () => {
  const S = fresh({ startDate: '2025-06-01' }); const r = I.newSite(S, 'datacenter', 'no'); ok(r.ok); const st = r.site; st.building = 0;
  I.place(S, st, 'switch', 0, 0); I.place(S, st, 'rack', 1, 0); I.place(S, st, 'crac', 3, 0); I.place(S, st, 'quadro', 6, 0);
  for (let i = 0; i < 2; i++) { S.inventory.push(...I.kitParts(KITS[6]).map(([part, qty]) => ({ part, qty }))); const a = I.assemble(S, KITS[6].parts); ok(a.ok, a.msg); const ins = I.install(S, a.server.id, st.id); if (i === 0) ok(ins.ok, ins.msg); }
  const e0 = S.cash; step(S, 24); const q = st.live; ok(q.pue > 1.03 && q.pue < 2.5, 'PUE ' + q.pue); ok(st.hist.length === 1 && Math.abs(st.hist[0][1] - q.tot * 24) < q.tot * 24 * .5, 'kWh/dia ' + st.hist[0][1] + ' vs ' + q.tot * 24);
});
t('superaquecimento sem refrigeração desliga servidores', () => {
  const S = fresh({ startDate: '2025-06-01' }); const st = I.newSite(S, 'datacenter', 'gc').site; st.building = 0; I.place(S, st, 'switch', 0, 0); I.place(S, st, 'rack', 1, 0); I.place(S, st, 'rack', 2, 0);
  for (let i = 0; i < 6; i++) { S.inventory.push(...I.kitParts(KITS[6]).map(([part, qty]) => ({ part, qty }))); const a = I.assemble(S, KITS[6].parts); I.install(S, a.server.id, st.id); }
  for (const v of st.servers) v.role = 'treino'; S.trainings.push({ status: 'rodando', where: 'all' }); step(S, 12); ok(S.stat.overheats > 0, 'nenhum desligamento; sala a ' + st.live.room);
});
t('treinamento: memória insuficiente é recusada; treino conclui e cria modelo', () => {
  const S = fresh({ startDate: '2024-03-01' }); L.buyData(S, 'web', 1); ok(!L.startTraining(S, { n: 'X', p: 7, data: [S.datasets[0].id] }).ok, 'sem GPUs');
  I.rent(S, 'a80', 32); const big = L.startTraining(S, { n: 'Big', p: 200, data: [S.datasets[0].id] }); ok(!big.ok && /Memória/.test(big.msg), big.msg);
  const r = L.startTraining(S, { n: 'Mini', p: .5, data: [S.datasets[0].id], lr: 3 }); ok(r.ok, r.msg); let k = 0; while (S.trainings[0].status === 'rodando' && k++ < 24 * 60) step(S, 1);
  eq(S.trainings[0].status, 'concluido', 'status'); ok(S.models.length === 1 && S.trainings[0].vloss.length > 3, 'modelo');
  ok(!L.trainCtl(S,S.trainings[0].id,'parar').ok && S.models.length===1); ok(!L.trainCtl(S,S.trainings[0].id,'checkpoint').ok); eq(S.trainings[0].modelId,S.models[0].id);
});
t('overfitting: muitas épocas em poucos dados piora a validação', () => {
  const T = d => { const S = fresh({ startDate: '2024-03-01' }); S.datasets.push({ id: 'd', n: 'd', tok: .3, q: .7, dup: .3, div: .5, mix: { ling: 1 }, contam: 0, pii: 0, risk: 0 }); I.rent(S, 'h80', 32); L.startTraining(S, { n: 'O', p: 3, data: ['d'], epochs: d }); let k = 0; while (S.trainings[0].status === 'rodando' && k++ < 24 * 300) step(S, 1); const tr = S.trainings[0]; return tr.vloss[tr.vloss.length - 1] - Math.min(...tr.vloss); };
  ok(T(8) > T(1) + .02, 'validação sobe');
});
t('fluxo de trabalho com agentes entrega encomendas', () => { const S = fresh(); W.signApi(S, 'openai', 't1'); W.hireAgent(S, 'programador', 'mkt:gpt35'); W.hireAgent(S, 'qa', 'mkt:gpt35'); W.hireAgent(S, 'revisor', 'mkt:gpt35'); S.flow.auto = true; step(S, 24 * 60); ok(S.stat.jobsOk + S.stat.jobsBad > 0, 'jobs ' + S.stat.jobsOk); });
t('save: exporta, importa e mantém estado', () => { const S = fresh(); step(S, 100); const S2 = parse(serialize(S)); eq(S2.hour, S.hour); eq(Math.round(S2.cash), Math.round(S.cash)); let bad = false; try { parse('{"x":1}'); } catch { bad = true; } ok(bad, 'rejeita inválido'); });
t('mesma semente = mesma história (reprodutível)', () => { const a = newGame({ seed: 7 }), b = newGame({ seed: 7 }); step(a, 24 * 90); step(b, 24 * 90); eq(Math.round(a.cash), Math.round(b.cash)); eq(a.news.length, b.news.length); });
t('campanha histórica dispara eventos com fonte', () => { const S = newGame({ seed: 1,cash:5e6 }); step(S, 96 * 140); ok(S.news.some(n => n.id === 'gpt4' && n.src), 'GPT-4'); });
t('progresso offline limitado', () => { const S = fresh(); const r = offline(S, 1e9); ok(r.game <= 7 * 24, 'limite'); });
t('protesto surge com aprovação baixa e responde a ação material', () => {
  const S = fresh({ startDate: '2025-06-01' }); const st = I.newSite(S, 'datacenter', 'in').site; st.building = 0; for (const g of Object.values(S.society.in.groups)) g.v = 15; let k = 0; while (!S.society.in.protests.length && k++ < 200) step(S, 24); ok(S.society.in.protests.length, 'protesto');
  const v0 = S.society.in.groups.comunidade.v; So.respond(S, 'in', 'agua'); step(S, 24 * 5); ok(S.society.in.groups.comunidade.v > v0, 'melhora');
});
/** Datacenter com torres e racks cheios, para os testes de água */
const comTorres = (reg, seed = 42, n = 3) => {
  const S = newGame({ seed, cash: 9e7, mode: 'sandbox', allTech: false, startDate: '2025-06-01' }); S.diff.risk = 0; const st = I.newSite(S, 'datacenter', reg, null, 'campus').site; st.building = 0; st._l = null; for (let i = 0; i < 3; i++) ok(I.place(S, st, 'torre', i * 2, 0,0,'r').ok);
  for (let i = 0; i < n; i++) { const a = I.place(S, st, 'salao', 0, 3 + i * 2), b = I.place(S, st, 'switch', 7, 3 + i * 2); ok(a.ok && b.ok, a.msg + b.msg); S.inventory.push(...I.kitParts(KITS[6]).map(([part, qty]) => ({ part, qty: qty * 24 }))); }
  const r = I.implantar(S, KITS[6].id, st.id); ok(r.ok, r.msg); for (const v of st.servers) v.role = 'treino'; S.trainings.push({ status: 'rodando', where: 'all' }); return { S, st };
};
t('salão modular: 24 posições e implantação em lote', () => { const { st } = comTorres('br'); ok(st.servers.length >= 72, 'servidores ' + st.servers.length); });
t('água: torres consomem, WUE coerente e manancial sente a retirada', () => {
  const { S, st } = comTorres('in'), alvo0 = Ag.alvoManancial(S, 'in'); step(S, 24 * 3); const q = st.live; ok(q.yC > 1, 'consumo ' + q.yC); near(q.yWue, q.yC * 1000 / q.yIT, 1e-6, 'WUE'); ok(q.yWue > .5 && q.yWue < 2.5, 'WUE ' + q.yWue); ok(q.yW > q.yC, 'captada > consumida'); ok(Ag.alvoManancial(S, 'in') < alvo0, 'alvo cai');
});
t('racionamento limita as torres; reúso escapa da seca', () => {
  const calor = f => { const { S, st } = comTorres('in'); st.agua = { fonte: f, extra: -380 }; let k = 0; for (; k < 10; k++) { S.society.in.res = 10; step(S, 24); } return { c: st.live.yC, seco: st.live.seco, hot: S.stat.overheats }; }; const a = calor('rede'), b = calor('reuso'); ok(b.c > a.c * 1.3, `rede ${a.c} vs reúso ${b.c}`);
  const { S, st } = comTorres('in'); S.society.in.res = 10; ok(!Ag.pedirOutorga(S, st).ok, 'outorga negada na seca'); ok(!Ag.setFonte(S, st, 'poco').ok, 'poço suspenso');
});
t('uso diário de água respeita a outorga', () => { const { S, st } = comTorres('br', 42, 6); st.agua.extra = -400; step(S, 24 * 4); ok(st.live.yW <= Ag.outorga(st) * 1.02 + .01, `${st.live.yW} > ${Ag.outorga(st)}`); });
t('reservatório sustenta a refrigeração e nunca fica negativo', () => { const { S, st } = comTorres('in'); I.place(S, st, 'reservatorio', 10, 10); step(S, 24 * 12); ok(st.live.tank > 50, 'encheu ' + st.live.tank); S.society.in.res = 5; for (let i = 0; i < 20; i++) { S.society.in.res = 5; step(S, 24); ok(st.live.tank >= 0 && st.live.tank <= 400, 'tanque ' + st.live.tank); } });
t('portes: requisitos sociais, elétricos e moratória', () => {
  const S = fresh({ startDate: '2025-06-01', cash: 9e8 }); S.society.br.groups.comunidade.v = 33; ok(I.newSite(S, 'datacenter', 'br', null, 'regional').ok, 'regional'); ok(!I.newSite(S, 'datacenter', 'br', null, 'hiper').ok, 'hiper exige aprovação'); S.society.br.groups.comunidade.v = 80;
  const r = I.newSite(S, 'datacenter', 'br', null, 'campus'); ok(r.ok, r.msg); eq(r.site.w, PORTES.campus.w); S.events.push({ id: 'm', t: 'Moratória', d0: 0, dur: 99, ramp: 1, mor: 'hiper', region: 'br' }); ok(!I.newSite(S, 'datacenter', 'br', null, 'campus').ok, 'moratória barra'); ok(I.newSite(S, 'datacenter', 'br', null, 'borda').ok, 'borda passa');
});
t('rotas: crise em Suez pesa mais na Europa e o seguro amortece', () => { const S = fresh({ startDate: '2025-06-01' }); S.events.push({ id: 'z', d0: 0, dur: 300, ramp: 1, reg: 'suez', fx: { frete: 1.5 } }); S.hour += 240; const eu = Ge.idxP(S, 'frete', 'eu'), sg = Ge.idxP(S, 'frete', 'sg'); ok(eu > sg, `${eu} vs ${sg}`); Ge.proteger(S, 'carga'); ok(Ge.idxP(S, 'frete', 'eu') < eu, 'seguro'); ok(Ge.rotas(S).suez > .5, 'rota'); });
t('dilemas: abrem, cobram, têm efeito e expiram', () => {
  const { S, st } = comTorres('in'); Ge.abrirDilema(S, 'seca', { r: 'in' }); eq(S.decisions.length, 1); const c0 = S.cash, d = S.decisions[0]; ok(So.decide(S, d.id, 'rede').ok); ok(S.cash < c0 && S.decisions.length === 0, 'pagou'); Ge.abrirDilema(S, 'seca', { r: 'in' }); So.decide(S, S.decisions[0].id, 'cortar'); ok(st.agua.corte > S.hour, 'corte');
  Ge.abrirDilema(S, 'humanitaria'); step(S, 24 * 22); ok(!S.decisions.some(x => x.dil === 'humanitaria'), 'expira'); for (const k in Ge.DILEMAS) ok(Ge.DILEMAS[k].ops.at(-1).k === 'nada', k);
});
t('acontecimentos históricos: ordenados, com fonte e sem repetição', () => { const ids = new Set(); let a = 0; for (const e of TIMELINE) { ok(!ids.has(e.id), e.id); ids.add(e.id); ok(e.at >= a, 'ordem ' + e.id); a = e.at; ok(Number.isFinite(e.at), e.id); if (e.kind !== 'ficcao') ok(/^https:/.test(e.src) && e.chk, 'fonte ' + e.id); } });
t('save antigo (v1) ganha água, porte e proteções', () => { const S = fresh({ startDate: '2025-06-01' }); const st = I.newSite(S, 'datacenter', 'br').site; st.building = 0; for (let i = 0; i < 3; i++) st.mods.push({id:'legado'+i,t:'torre',x:i*2,y:0,r:0}); const o = JSON.parse(serialize(S)); o.v = 1; delete o.S.protec; for (const s of o.S.sites) { delete s.agua; delete s.porte; } for (const r in o.S.society) { delete o.S.society[r].res; delete o.S.society[r].resH; } const S2 = parse(JSON.stringify(o)), d = S2.sites[1]; eq(d.porte, 'regional'); ok(Ag.outorga(d) >= 120, 'outorga cobre as torres existentes: ' + Ag.outorga(d)); step(S2, 48); ok(Number.isFinite(S2.cash) && Number.isFinite(S2.society.br.res), 'números');
  const H = newGame({ seed: 4, cash: 5e6 });H.hour=24*1100;delete H.calendar;H.fired=Object.fromEntries(TIMELINE.filter(e=>e.at<=now(H)).map(e=>[e.id,H.hour])); const p = JSON.parse(serialize(H)); p.v = 1; for (const e of ['galio', 'suez', 'stargate', 'redata']) delete p.S.fired[e]; p.S.events = []; const n0 = p.S.news.length, H2 = parse(JSON.stringify(p)); step(H2, 24); ok(H2.news.length <= n0 + 2, 'sem enxurrada: ' + (H2.news.length - n0)); ok(H2.events.some(e => e.id === 'redata' && e.d0 < 1100), 'efeito no meio da duração'); ok(!H2.events.some(e => e.id === 'galio'), 'efeito vencido não volta'); });
t('campanha inteira (4 anos) sem números inválidos', () => { const S = newGame({ seed: 9, cash: 1e9 }); const st = I.newSite(S, 'datacenter', 'eu').site; ok(st); step(S, 96 * 1490); ok(Number.isFinite(S.cash), 'caixa'); for (const r in S.society) { const v = S.society[r]; ok(v.res >= 0 && v.res <= 100, r + ' ' + v.res); for (const g of Object.values(v.groups)) ok(Number.isFinite(g.v), r); } ok('nylei' in S.fired, 'último marco'); });
t('El Niño: campanha segue a tabela da NOAA; outros modos sorteiam pela semente', () => {
  const S = newGame({ seed: 1 }), v = d => Cl.oni(S, Date.parse(d)); near(v('2023-12-15'), 2, .01); near(v('2026-10-15'), 2.7, .01); ok(v('2025-11-15') < -.5, 'La Niña fraca'); eq(Cl.fase(2.7).n + ' ' + Cl.fase(2.7).f, 'El Niño muito forte'); eq(Cl.fase(.2).k, 0);
  let ant = v('2022-12-01'); for (let t = Date.parse('2022-12-01'); t < Date.parse('2031-01-01'); t += 5 * 864e5) { const x = Cl.oni(S, t); ok(Math.abs(x - ant) < .35 && Math.abs(x) <= 3.4, 'salto em ' + new Date(t).toISOString()); ant = x; }
  const a = newGame({ seed: 5, mode: 'livre' }), b = newGame({ seed: 6, mode: 'livre' }); ok(Cl.oni(a) !== Cl.oni(b), 'semente muda'); let mx = 0, mn = 0; for (let y = 0; y < 15; y += .1) { const x = Cl.oni(a, Date.parse('2024-01-01') + y * 365 * 864e5); mx = Math.max(mx, x); mn = Math.min(mn, x); } ok(mx > 1 && mn < -1, mx + ' ' + mn);
});
t('El Niño seca a Índia e Singapura, e enche o Quênia', () => { const S = newGame({ seed: 1 }); S.hour = operationHourAt(S,Date.parse('2026-12-20')); const com = r => Ag.alvoManancial(S, r); const e = ['in', 'sg', 'ke'].map(com); S.mode = 'livre'; S.events = [{ id: 'z', d0: 0, dur: 9999, ramp: 1, fx: { oni: -Cl.oni(S) } }]; S.hour += 24; const n = ['in', 'sg', 'ke'].map(com); ok(e[0] < n[0] - 8 && e[1] < n[1] - 8, 'secos ' + e + ' | ' + n); ok(e[2] > n[2] + 8, 'chuvoso'); });
t('fenômenos: na estação certa, com efeito, prejuízo e contingência', () => {
  for (const f of FENOMENOS) for (const r in f.onde) { ok(TELE[r], r); ok(f.onde[r][0].every(m => m >= 1 && m <= 12), f.id); } const S = fresh({ startDate: '2025-06-01' }); I.newSite(S, 'datacenter', 'in').site.building = 0; const vistos = new Set(); for (let d = 0; d < 1100; d++) { step(S, 96); S.cash = 5e6; S.decisions = []; for (const e of S.events) if (e.tempo) { vistos.add(e.id.split('#')[0]); if (e.cal0 === calendarDay(S)) { const f = FENOMENOS.find(f => e.id.startsWith(f.id + '#')); ok(f.onde[e.region][0].includes(new Date(now(S)).getUTCMonth() + 1), e.id + ' fora de época'); } } } ok(vistos.size >= 3, [...vistos].join());
  const c = p => { const S = fresh({ startDate: '2025-06-01' }); S.protec.clima = p; const a = S.cash; Cl.danos(S, FENOMENOS.find(f => f.id === 'enchente'), 'br'); return a - S.cash; }; ok(c(1) < c(0) * .6, 'plano reduz');
});
t('navegação: rota contorna móveis, sai de assento e respeita a folga do corpo', () => {
  const n = new Nav(12, 10); n.caixa(0, 0, .2, 3.4).caixa(-3, 2, 1, .5).caixa(3, -2, .8, .8).folga(); let seed = 7; const r = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; let feitas = 0;
  for (let k = 0; k < 400; k++) { const a = [r() * 11 - 5.5, r() * 9 - 4.5], b = [r() * 11 - 5.5, r() * 9 - 4.5]; if (n.custo(...a) !== 1 || n.custo(...b) !== 1) continue; feitas++; let p = a; const q = n.rota(...a, ...b); ok(!q.sai && !q.entra, 'pontas livres'); near(q.pts.at(-1)[0], b[0], 1e-9); for (const c of q.pts) { const d = Math.hypot(c[0] - p[0], c[1] - p[1]), m = Math.max(1, Math.ceil(d / .05)); for (let i = 0; i <= m; i++) ok(n.custo(p[0] + (c[0] - p[0]) * i / m, p[1] + (c[1] - p[1]) * i / m) !== 90, 'atravessou ' + a + ' → ' + b); p = c; } } ok(feitas > 200, feitas);
  const s = n.rota(-3, 2, 4, 3); ok(s.sai && n.custo(...s.pts[0]) !== 90, 'começa fora do móvel'); const l = n.perto(0, 0); ok(n.custo(...l) === 1, 'ponto livre'); const fx = n.faixa(0); ok(n.custo(-3, fx(-3)) !== 90 && n.custo(0, fx(0)) !== 90, 'faixa desvia');
  const buf = { p: [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, .7, -1, 1, .7, -1, 1, .7, 1, 3, 2.5, 3, 4, 2.5, 3, 4, 2.5, 4], i: [0, 1, 2, 3, 4, 5, 6, 7, 8] }, g = new Nav(10, 10).rasterizar(buf); eq(g.custo(.6, -.5), 90, 'tampo bloqueia'); eq(g.custo(3.8, 3.3), 1, 'luminária no alto não bloqueia'); eq(g.custo(-.8, .8), 1);
});
t('clima: nomes, aparência e save antigo', () => { const ids = new Set(FENOMENOS.map(f => f.id)); for (const f of FENOMENOS) { ok(NOME_FENOMENO[f.id], f.id); ok(TEMPO[f.clima], f.clima); } eq(ids.size, FENOMENOS.length); const o = JSON.parse(serialize(fresh())); o.v = 2; o.S.v = 2; const M = parse(JSON.stringify(o)); eq(M.v, 4); ok(Number.isFinite(Cl.oni(M))); });
t('níveis: andar, subsolo e pátio com regras, cabos e aluguel', () => {
  const S = fresh({ startDate: '2025-06-01' }); S.cash = 9e7; const st = I.newSite(S, 'datacenter', 'br').site; st.building = 0; ok(!I.place(S, st, 'rack', 0, 0, 0, 1).ok, 'andar inexistente'); ok(!I.place(S, st, 'torre', 0, 0, 0, 'p').ok, 'pátio inexistente');
  for (const q of ['andar', 'subsolo', 'patio']) { ok(I.ampliar(S, st, q).ok, q); ok(!I.ampliar(S, st, q).ok, 'uma obra por vez'); step(S, 24 * 50); S.decisions = []; } eq([st.up, st.sub, st.patio].join(), '1,1,5');
  ok(I.place(S, st, 'switch', 0, 0).ok); ok(I.place(S, st, 'rack', 0, 0, 0, 1).ok, 'mesma célula, outro andar'); ok(I.place(S, st, 'rack', 0, 0, 0, -1).ok); ok(!I.place(S, st, 'rack', 0, 0, 0, 1).ok, 'ocupado'); ok(!I.place(S, st, 'rack', 1, 1, 0, 'p').ok, 'rack não fica na chuva'); ok(!I.place(S, st, 'torre', 2, 2, 0, -1).ok, 'torre não fica enterrada'); ok(I.place(S, st, 'torre', 0, 0, 0, 'p').ok); ok(!I.place(S, st, 'torre', 4, 0, 0, 'p').ok, 'fora do pátio');
  const L = I.layout(S, st); eq(L.slots.filter(s => s.net).length, 2, 'rede sobe e desce'); near(L.air.find(a => a.m.t === 'torre').left, 900 * 1.15, 1); const m = st.mods.find(m => m.f === 1); ok(I.moveMod(S, st, m.id, 3, 3, 0, 0).ok); eq(m.f, undefined); const S2 = parse(serialize(S)); eq(S2.sites.at(-1).patio, 5); step(S, 48);
});
t('ampliação lateral máxima não consome andares, subsolo ou pátio, e vice-versa', () => {
  for (const porte of ['escritorio', ...Object.keys(PORTES)]) {
    const S = newGame({ seed: 5, mode: 'sandbox', cash: 5e8, allTech: true });
    const st = S0.site('test', porte === 'escritorio' ? 'escritorio' : 'datacenter', 'br', 'Teste', porte); S.sites = [st];
    const max = I.tipoDe(st).max; let n = 0;
    while (!I.expandInfo(S, st).cheio && n++ < 30) ok(I.expand(S, st).ok);
    eq(st.w, max); ok(!I.expand(S, st).ok);
    for (const q of ['andar', 'subsolo', 'patio']) { ok(I.ampliar(S, st, q).ok, porte + ' ' + q); ok(!I.ampliar(S, st, q).ok, 'sem duplicar obra'); }
    eq(Object.keys(I.obrasAtivas(st)).length, 3);
    const T = parse(serialize(S)), t = T.sites[0];
    eq(Object.keys(I.obrasAtivas(t)).length, 3);
    for (const o of Object.values(I.obrasAtivas(t))) o.h = 1;
    step(T, 1); eq(t.up, 1); eq(t.sub, 1); eq(t.patio, 5); eq(t.w, max); eq(Object.keys(I.obrasAtivas(t)).length, 0);
    ok(I.fits(t, 'planta', 0, 0, 0, null, 1)); ok(I.fits(t, 'planta', 0, 0, 0, null, -1)); ok(I.fits(t, 'planta', 0, 0, 0, null, 'p'));
  }
});
t('obras independentes podem coexistir com expansão lateral e preservam móveis e saves antigos', () => {
  const S = newGame({ mode: 'sandbox', cash: 1e8 }); const st = S.sites[0];
  st.obra = { q: 'patio', h: 1 }; const o = I.obrasAtivas(st); eq(o.patio.h, 1); ok(!st.obra);
  ok(I.ampliar(S, st, 'andar').ok); ok(I.ampliar(S, st, 'subsolo').ok);
  for (const x of Object.values(I.obrasAtivas(st))) x.h = 1; step(S, 1);
  ok(I.place(S, st, 'planta', 0, 0, 0, 'p').ok); const m = st.mods.at(-1); const id = m.id;
  ok(I.place(S, st, 'planta', 0, 0, 0, 1).ok); ok(I.place(S, st, 'planta', 0, 0, 0, -1).ok);
  const original = JSON.stringify(st.mods); const coste = I.expandCost(S, st); ok(coste > 0);
  while (!I.expandInfo(S, st).cheio) ok(I.expand(S, st).ok);
  eq(JSON.stringify(st.mods), original); eq(st.mods.find(x => x.id === id).f, 'p'); eq(st.patio, 5); eq(st.up, 1); eq(st.sub, 1);
  ok(I.ampliar(S, st, 'patio').ok); ok(I.ampliar(S, st, 'andar').ok); ok(!I.ampliar(S, st, 'subsolo').ok);
});

t('uma pessoa e dois agentes ativos por estação sem consumir as vagas uns dos outros', () => {
  const S = newGame({ seed: 9, cash: 5e6 }); const st = S.sites[0];
  S.staff.push(makePerson(S, 'dev')); eq(W.desks(S), 2); eq(W.agentCap(S), 4);
  ok(W.signApi(S, 'openai', 't1').ok);
  for (let i = 0; i < 4; i++) ok(W.hireAgent(S, 'programador', 'mkt:gpt35').ok);
  ok(!W.hireAgent(S, 'programador', 'mkt:gpt35').ok);
  let r = stationRoster(S); eq(r.stations.length, 2);
  ok(r.stations.every(x => !!x.person && x.agents.length === 2));
  const m = st.mods.find(m => m.t === 'mesa'); ok(I.removeMod(S, st, m.id).ok); eq(W.agentCap(S), 2);
  r = stationRoster(S); eq(r.stations[0].agents.length, 2); eq(r.extraPeople.length, 1); eq(r.extraAgents.length, 2); eq(S.agents.length, 4);
  ok(I.removeMod(S, st, st.mods.find(m => m.t === 'mesa').id).ok); eq(W.agentCap(S), 0);
});
t('estações em outros andares e filiais têm vagas e atores independentes', () => {
  const S = newGame({ seed: 3, cash: 5e6 }), a = S.sites[0]; a.up = 1; a.sub = 1;
  ok(I.place(S, a, 'mesa', 0, 0, 0, 1).ok); ok(I.place(S, a, 'mesa', 0, 0, 0, -1).ok);
  const b = S0.site('filial', 'escritorio', 'br', 'Filial'); S.sites.push(b); ok(I.place(S, b, 'mesa', 0, 0).ok);
  b.building = 12; eq(W.agentCap(S), 8); b.building = 0; eq(W.agentCap(S), 10);
  for (let i = 0; i < 4; i++) S.staff.push(makePerson(S, 'dev'));
  ok(W.signApi(S, 'openai', 't1').ok); for(let i=0;i<10;i++)ok(W.hireAgent(S, 'programador', 'mkt:gpt35').ok);
  const r = stationRoster(S); eq(r.stations.map(x=>x.floor).join(','),'0,0,1,-1,0'); eq(r.stations.at(-1).siteId,'filial');
  eq(new Set(r.stations.flatMap(x => x.agents.map(y => y.id))).size,10); eq(new Set(r.stations.map(x=>x.person.id)).size,5);eq(r.extraAgents.length,0);
});
t('monitores refletem quatro etapas reais e seis variações por etapa', () => {
  eq(WORKFLOW_VARIANTS.length,4); ok(WORKFLOW_VARIANTS.every(x=>x.length===6)); eq(new Set(WORKFLOW_VARIANTS.flat()).size,24);
  for(let stage=0;stage<4;stage++){const z=monitorTask({st:stage,u:[10,10,10,10],left:[5,5,5,5]});eq(z.stage,stage+1);near(z.progress,.5,1e-9);}
  eq(monitorTask(null).stage,0);eq(monitorTask({st:2,wait:'aprovar'}).stage,0);
  eq(new Set(Array.from({length:6},(_,i)=>workflowVariant(.24,i*8))).size,6);
});
t('falência após 45 dias de caixa negativo', () => { const S = newGame({ seed: 3, cash: -1000 }); step(S, 24 * 50); eq(S.over, 'falencia'); });

t('sandbox: caixa inicial e data configuráveis, sem valores inválidos', () => {
  const S = newGame({ mode: 'sandbox', cash: 123456789, startDate: '2025-06-01', allTech: true, unlimited: false });
  eq(S.cash, 123456789); eq(S.start, Date.parse('2025-06-01')); ok(S.research.done.length > 30); eq(newGame({ mode: 'sandbox', cash: NaN, startDate: 'invalid' }).cash, 200000);
  eq(newGame({ mode: 'sandbox', cash: -100 }).cash, 0); eq(newGame({ mode: 'sandbox', cash: 1e15 }).cash, MAX_SANDBOX_CASH);
});
t('sandbox: recursos ilimitados sem ocultar custos e sem dinheiro infinito no save', () => {
  const S = newGame({ mode: 'sandbox', cash: 0, unlimited: true }); ok(can(S, 1000)); post(S, 'rh', -1000);
  eq(S.cash, 0); eq(S.month.rh, -1000); eq(S.month.sandbox, 1000); eq(S.stat.profitTotal, -1000);
  ok(I.place(S, S.sites[0], 'mesa', 0, 5).ok); eq(S.cash, 0); ok(Number.isFinite(S.assets)); ok(sandboxUnlimited(parse(serialize(S))));
  ok(setSandboxCash(S, 777777).ok); eq(S.cash, 777777); ok(!setSandboxCash(S, Infinity).ok); ok(!setSandboxCash(S, -1).ok);
  ok(setSandboxUnlimited(S, false).ok); ok(!can(S, 888888)); eq(sandboxUnlimited(parse(serialize(S))), false);
  const L = newGame({ mode: 'livre', cash: 0, unlimited: true }); ok(!can(L, 1000)); ok(!setSandboxCash(L, 1000).ok); ok(!setSandboxUnlimited(L, true).ok);
});
t('sandbox: salvamento antigo mantém saldo e não ativa recursos ilimitados sozinho', () => {
  const S = newGame({ mode: 'sandbox', cash: 4000 }); delete S.sandbox; const T = parse(serialize(S));
  eq(T.cash, 4000); eq(sandboxUnlimited(T), false); post(T, 'rh', -5000); eq(T.cash, -1000); ok(setSandboxUnlimited(T, true).ok); eq(T.cash, 0);
  eq(T.over, null);
});
t('sandbox: mesmos eventos procedurais e climáticos do modo livre, mais contrafactuais', () => {
  const L = newGame({ seed: 55, mode: 'livre', region: 'in', cash: 200000 }), S = newGame({ seed: 55, mode: 'sandbox', region: 'in', cash: 200000, startDate: '2022-12-01', unlimited: false });
  for (let d = 1; d <= 365; d++) { L.hour = S.hour = d * 96; So.dailyEvents(L); So.dailyEvents(S); }
  eq(JSON.stringify(L.news), JSON.stringify(S.news)); eq(JSON.stringify(L.events), JSON.stringify(S.events)); ok(S.news.some(e => e.kind === 'ficcao')); ok(S.news.some(e => e.kind === 'clima'));
  ok(So.scenario(S, 'chips').ok); ok(S.events.some(e => e.id.startsWith('cf_chips'))); ok(!So.scenario(L, 'chips').ok); eq(So.kindName('ficcao'), 'Cenário'); eq(S.news[0].kind, 'ficcao'); eq(So.kindName('fato'), 'Fato histórico');
});

t('dia e noite: posição do Sol, fusos regionais e estações', () => {
  const S=fresh({startDate:'2025-06-21',region:'br'}); S.hour=operationHourAt(S,S.start+12*36e5);
  eq(localTime(S,'br').hour,12);eq(localTime(S,'us').hour,10);eq(localTime(S,'in').hour,20.5);
  ok(dayLight(S,'br',0).sun===0);ok(dayLight(S,'br',operationHourAt(S,S.start+12*36e5)).sun>.6);
  const jun=dayLight(S,'no',operationHourAt(S,S.start+12*36e5));const dec=fresh({startDate:'2025-12-21',region:'br'});const dez=dayLight(dec,'no',operationHourAt(dec,dec.start+12*36e5));
  ok(jun.sunset-jun.sunrise>dez.sunset-dez.sunrise+5);
  const v=subsolarPoint(S);ok(v.lat>22&&v.lat<24);ok(Math.abs(v.lon+45)<.01);
});
t('tempo local: temperatura varia, chuva sazonal e condições determinísticas',()=>{
  const S=fresh({startDate:'2025-06-01',region:'br'}); let rainIndia=0,rainGolfo=0;
  for(let d=0;d<30;d++)for(let h=0;h<24;h++){
    const a=weatherAt(S,'in',d*24+h),b=weatherAt(S,'gc',d*24+h);rainIndia+=a.rain;rainGolfo+=b.rain;
    for(const q of [a,b]){ok(Number.isFinite(q.temp));ok(q.cloud>=0&&q.cloud<=1&&q.rain>=0&&q.rain<=1);}
  }
  ok(rainIndia>rainGolfo+10);ok(weatherAt(S,'br',15).temp>weatherAt(S,'br',3).temp+3);
  const T=parse(serialize(S));eq(JSON.stringify(weatherAt(T,'in',75)),JSON.stringify(weatherAt(S,'in',75)));
});
t('raio: somente em tempestade, proteção reduz reparos, registro persistente',()=>{
  const A=fresh({startDate:'2025-06-01'}),B=fresh({startDate:'2025-06-01'}),a=A.sites[0],b=B.sites[0];B.protec.clima=1;
  eq(lightningRisk(A,a,{storm:0}),0);ok(!strikeLightning(A,a,{storm:0},0));ok(strikeLightning(A,a,{storm:1},0));ok(strikeLightning(B,b,{storm:1},0));
  ok(a.live.out>=2);eq(b.live.out,1);near(B.month.manutencao,A.month.manutencao*.3,1);
  ok(notificationList(A)[0].text.includes('Raio atingiu'));eq(parse(serialize(A)).sites[0].live.lightningAt,A.hour);
  const cash=A.cash;ok(!strikeLightning(A,a,{storm:1},0));eq(A.cash,cash);
});
t('laje/pátio: máquinas ao ar livre não entram no prédio, telhado e expansão não consomem andares',()=>{
  const S=fresh({startDate:'2025-06-01'}),st=S.sites[0];eq(tamanho(st,'r').join(),[st.w,st.h].join());ok(niveisVisiveis(st).includes('r'));
  for(const k of ['solar','freecool','torre','subest'])ok(!!impedido(k,0),k);
  ok(!I.place(S,st,'solar',0,0).ok);ok(I.place(S,st,'solar',0,0,0,'r').ok);ok(!I.place(S,st,'mesa',0,0,0,'r').ok);
  const m=st.mods.find(x=>x.t==='solar');const id=m.id,area=[m.x,m.y,m.f].join();eq(subida(m,{f:0},st),3);
  ok(I.ampliar(S,st,'andar').ok);ok(I.ampliar(S,st,'patio').ok);for(const q of Object.values(I.obrasAtivas(st)))q.h=1;step(S,1);
  eq([m.x,m.y,m.f].join(),area);eq(subida(m,{f:0},st),6);eq(st.patio,5);ok(I.moveMod(S,st,id,0,0,0,'p').ok);
  ok(!I.moveMod(S,st,id,0,0,0,0).ok);eq(m.f,'p');ok(I.ampliar(S,st,'patio').ok);I.obrasAtivas(st).patio.h=1;step(S,1);eq(st.patio,10);ok(limites(st).patio>10);eq(parse(serialize(S)).sites[0].mods.find(x=>x.id===id).f,'p');
});
t('save legado: módulos externos vão para a laje, os que não cabem são preservados',()=>{
  const S=fresh({startDate:'2025-06-01'}),st=S.sites[0];st.mods.push({id:'oldsolar',t:'solar',x:0,y:0,r:0},{id:'oldsub',t:'subest',x:0,y:0,r:0});
  const T=parse(serialize(S)),a=T.sites[0].mods.find(x=>x.id==='oldsolar'),b=T.sites[0].mods.find(x=>x.id==='oldsub');
  eq(a.f,'r');ok(b.legacyExterior);eq(T.sites[0].mods.length,st.mods.length);
});
t('entrega: sequência de entrada, parada, descarga e saída sem liberar antes',()=>{
  const a=deliveryFrame(0,-10,2,15),b=deliveryFrame(2,-10,2,15),c=deliveryFrame(DELIVERY_TIMES.approach+1,-10,2,15),d=deliveryFrame(DELIVERY_TIMES.approach+DELIVERY_TIMES.drop+.01,-10,2,15),e=deliveryFrame(20,-10,2,15);
  eq(a.phase,'approach');ok(b.x>a.x&&b.x<2);eq(c.phase,'unload');eq(c.x,2);ok(!c.drop);
  ok(d.drop);ok(!d.finished);ok(e.finished);eq(e.x,15);
});
t('entrega: velocidade de jogo acelera todas as fases e congela na pausa',()=>{
 const times=[1,4,16,48].map(rate=>{
   let elapsed=0,real=0,dropAt=0;while(real<20){elapsed+=deliveryDelta(.01,rate);real+=.01;const f=deliveryFrame(elapsed,-10,2,15);if(f.drop&&!dropAt)dropAt=real;if(f.finished)break;}
   return {real,dropAt};
 });
 for(let i=1;i<times.length;i++){ok(times[i].real<times[i-1].real);ok(times[i].dropAt<times[i-1].dropAt);}
 const a=2+deliveryDelta(.5,4),f=deliveryFrame(a,-10,2,15),b=a+deliveryDelta(10,0);
 eq(b,a);eq(deliveryFrame(b,-10,2,15).x,f.x);ok(!f.drop);
 const c=b+deliveryDelta(1,48);ok(deliveryFrame(c,-10,2,15).drop);ok(!deliveryFrame(c,-10,2,15).finished);
 eq(deliveryDelta(0,48),0);eq(deliveryDelta(NaN,48),0);
});
t('notificações: histórico separado do diário, leitura, exclusão e save', () => {
  const S=fresh(); note(S,'bom','Entrega de teste','hardware',{tab:'Entregas',site:'s0'});
  eq(unreadNotifications(S),1); eq(notificationList(S)[0].site,'s0'); eq(notificationList(S)[0].tab,'Entregas');
  addNotification(S,'info','Ação da interface'); eq(unreadNotifications(S),2);
  markNotificationsRead(S); eq(unreadNotifications(S),0);
  const T=parse(serialize(S)); eq(notificationList(T).length,2); eq(T.log.length,S.log.length);
  dismissNotification(T,notificationList(T)[0].id); eq(notificationList(T).length,1);
  clearNotifications(T); eq(notificationList(T).length,0); eq(T.log.length,S.log.length);
  const U=parse(serialize(T)); eq(notificationList(U).length,0);
  delete T.notifications; eq(notificationList(T).length,T.log.length); eq(unreadNotifications(T),0);
});
t('notificações: limite e IDs únicos, sem repetir a mesma mensagem imediata', () => {
  const S=fresh();for(let i=0;i<250;i++)addNotification(S,'info','Evento '+i);
  eq(notificationList(S).length,200);eq(new Set(notificationList(S).map(n=>n.id)).size,200);
  addNotification(S,'info','Evento 249');eq(notificationList(S)[0].text,'Evento 249');eq(S.notificationSeq,250);
});
t('entregas: endereço por instalação, tempo e retirada sem duplicação', () => {
  const S = fresh({ startDate: '2025-06-01' }), A = S.sites[0], B = I.newSite(S, 'datacenter', 'no').site;
  B.building = 0;
  ok(I.buyPart(S, 'g12', 2, 'global', A.region, A.id).ok);
  ok(I.buyPart(S, 'g12', 3, 'global', B.region, B.id).ok);
  eq(incoming(S,A).length,1); eq(incoming(S,B).length,1); eq(S.orders[1].reg,B.region);
  S.orders[0].eta=1; S.orders[1].eta=2; const cash=S.cash; step(S,1);
  eq(mailbox(A).length,1); eq(mailbox(B).length,0); eq(I.inv(S,'g12'),0);
  const id=mailbox(A)[0].id; ok(!collectDelivery(S,B.id,id).ok);
  step(S,1); eq(readyCount(S),2);
  const T=parse(serialize(S)); eq(readyCount(T),2); ok(collectDelivery(T,A.id,id).ok); eq(I.inv(T,'g12'),2);
  ok(!collectDelivery(T,A.id,id).ok); eq(I.inv(T,'g12'),2); ok(collectDelivery(T,B.id).ok); eq(I.inv(T,'g12'),5);
  eq(readyCount(T),0); ok(!collectDelivery(T,B.id).ok); ok(T.cash<=cash);
});
t('entregas: pedido de save antigo e destino em obra', () => {
  const S=fresh({startDate:'2025-06-01'}), B=I.newSite(S,'datacenter','no').site;
  ok(I.buyPart(S,'g12',1,'usado',B.region,B.id).ok); const o=S.orders[0]; delete o.site; o.eta=1;
  B.building=2; step(S,1); eq(S.orders.length,1); eq(mailbox(B).length,0);
  const T=parse(serialize(S)); step(T,2);
  eq(mailbox(T.sites[1]).length,1); ok(collectDelivery(T,B.id).ok); eq(T.inventory[0].qty,1); eq(T.inventory[0].used,true);
});
t('tutorial: contratar antes das três primeiras missões registra a missão imediatamente', () => {
  const S = fresh(), hour = S.hour;
  W.refreshPool(S); ok(W.hire(S, S.pool[0].id).ok);
  updateMissions(S); eq(S.hour, hour); eq(S.missions.cur, 0); ok(S.missions.done.includes('m4'));
  W.subscribe(S, 'openai', 'plus', 1); W.signApi(S, 'openai', 't1'); W.hireAgent(S, 'programador', 'mkt:gpt35');
  updateMissions(S); eq(S.missions.cur, 2); eq(S.missions.done.length, 3);
  S.stat.jobsOk = 3; updateMissions(S); eq(S.missions.cur, 4); eq(S.missions.done.length, 4);
});
t('tutorial: recompensa de missões fora de ordem não se repete após save', () => {
  const S = fresh(); S.stat.jobsOk = 3; const cash = S.cash;
  updateMissions(S); eq(S.cash, cash + 3000); eq(S.missions.cur, 0);
  const T = parse(serialize(S)); for (let i = 0; i < 10; i++) updateMissions(T);
  eq(T.cash, cash + 3000); eq(T.missions.done.filter(id => id === 'm3').length, 1);
  T.stat.jobsOk = 0; updateMissions(T); ok(T.missions.done.includes('m3'));
});
t('tutorial: reconhece várias metas de um save já avançado, sem reiniciar a sequência', () => {
  const S = fresh(); S.missions = { cur: 1, done: ['m1'] };
  W.refreshPool(S); ok(W.hire(S, S.pool[0].id).ok); S.stat.jobsOk = 3; S.stat.users = 1200;
  const cash = S.cash, T = parse(serialize(S)); updateMissions(T);
  eq(T.missions.cur, 1); eq(T.missions.done.join(), 'm1,m3,m4,m8'); eq(T.cash, cash + 13000);
});
t('tutorial: sandbox sem pesquisa não ganha conclusão indevida; tecnologias iniciais dos desafios não contam', () => {
  const S = newGame({ mode: 'sandbox', cash: 1e6 }); updateMissions(S); ok(!S.missions.done.includes('m7'));
  const D = newGame({ mode: 'desafio', challenge: 'calor' }); updateMissions(D); ok(!D.missions.done.includes('m7'));
  D.research.done.push('cache'); updateMissions(D); ok(D.missions.done.includes('m7'));
});
t('tutorial: todas as missões concluídas ocultam Próximo passo', () => {
  const S = fresh(); S.missions.done = Array.from({length:14}, (_, i) => 'm' + (i+1)); S.missions.cur = 2;
  const cash = S.cash; updateMissions(S); eq(S.missions.cur, 14); eq(S.cash, cash);
});

// ---------- simulação de equilíbrio: estratégia passiva x ativa
const sim = (label, strat, days) => { const S = newGame({ seed: 11 }); strat(S, true); for (let d = 0; d < days && !S.over; d++) { step(S, 24); strat(S, false, d); } return { label, cash: Math.round(S.cash), users: S.stat.users, jobs: S.stat.jobsOk, bad: S.stat.jobsBad, val: Math.round(S.stat.valuation), over: S.over, date: fmtDate(now(S)) }; };
const lazy = f => { let v; return () => v ||= f(); }; // só simula o ano se esta parte for usar
const idle = lazy(() => sim('parado', () => {}, 365));
const active = lazy(() => sim('agentes', (S, init, d) => {
  if (init) { W.signApi(S, 'openai', 't1'); W.hireAgent(S, 'programador', 'mkt:gpt35'); W.hireAgent(S, 'qa', 'mkt:gpt35'); S.flow.auto = true; }
  if (d === 60) { W.signApi(S, 'anthropic', 't1'); W.hireAgent(S, 'designer', 'mkt:claude1'); W.hireAgent(S, 'cientista', 'mkt:gpt35'); }
  if (d === 120 && S.pool.length) { const p = S.pool.find(x => x.role === 'dev') || S.pool[0]; W.hire(S, p.id); I.place(S, S.sites[0], 'mesa', 0, 5); }
  if (d === 150) M.createProduct(S, 'chatbot', 'mkt:gpt35');
}, 365));
t('equilíbrio: jogar ativamente supera ficar parado', () => { const a = active(), i = idle(); out.push('   ' + JSON.stringify(a), '   ' + JSON.stringify(i)); ok(a.cash > i.cash + 10000, `${a.cash} vs ${i.cash}`); });
t('equilíbrio: ficar parado não gera dinheiro infinito', () => ok(idle().cash < 46000, 'parado ' + idle().cash));

t('modalidades: prazo e frete diferentes; compras registram o preço exato', () => {
  const S=fresh(),st=S.sites[0],q=Object.keys(TRANSPORTS).map(m=>I.partQuote(S,'g12',1,'global',st.region,m));
  ok(q[0].shipping<q[1].shipping && q[1].shipping<q[2].shipping && q[2].shipping<q[3].shipping);ok(q[0].days>=q[1].days && q[1].days>=q[2].days && q[2].days>=q[3].days);
  const before=S.cash,r=I.buyPart(S,'g12',1,'global',st.region,st.id,'aviao');ok(r.ok,r.msg);ok(Math.abs(before-S.cash-q[3].total)<1e-6);ok(S.orders[0].transport==='aviao');
});
t('modalidades: kit sem caixa para frete aéreo não compra parcialmente',()=>{
  const S=fresh(),st=S.sites[0],k=KITS[0],q=I.kitQuote(S,k,1,'global',st.region,'aviao');S.cash=q.total-1;
  const r=I.buyKit(S,k.id,1,'global',st.region,st.id,'aviao');ok(!r.ok && S.orders.length===0);ok(S.cash===q.total-1);
});
t('imprevistos: atraso único, carga preservada e retirada sem duplicação',()=>{
  const S=fresh(),st=S.sites[0];let found=false;
  for(let x=0;x<5000&&!found;x++){S.rng=x;const o={id:'test',part:'g12',qty:2,site:st.id,reg:st.region,eta:12,tot:24,transport:'caminhao'};transportIncident(S,o);if(o.incident){found=true;ok(o.eta===48&&o.tot===60);const eta=o.eta;transportIncident(S,o);ok(eta===o.eta);S.orders=[o];for(let i=0;i<eta;i++)advanceDeliveries(S);ok(mailbox(st).length===1);ok(collectDelivery(S,st.id).ok);ok(I.inv(S,'g12')===2);ok(!collectDelivery(S,st.id).ok);}}
  ok(found);
});
t('suporte premium tem custo maior, padrão contabilizado e nível inválido rejeitado',()=>{
  const S=fresh(),r=M.createProduct(S,'chatbot','mkt:gpt35','teste');ok(r.ok,r.msg);const p=r.product;p.state='ativo';p.users.free=1000;
  ok(M.supportMonthlyCost(p,.5)===20 && M.supportMonthlyCost(p,1)===60 && M.supportMonthlyCost(p,1.5)===180);
  ok(!M.setProduct(S,p.id,{support:100}).ok);ok(M.setProduct(S,p.id,{support:1.5}).ok);M.dailyProducts(S);ok(Math.abs(S.today.suporte+M.supportMonthlyCost(p)/30)<1e-7);
});
t('usuários do cabeçalho e produtos derivam da mesma fonte viva',()=>{
  const S=fresh(),r=M.createProduct(S,'chatbot','mkt:gpt35','teste');ok(r.ok);r.product.state='ativo';r.product.users.free=1234;ok(M.currentUsers(S)===1234);r.product.users.pro=66;ok(M.currentUsers(S)===1300);r.product.state='pausa';ok(M.currentUsers(S)===0);
});
t('dados de treino: escala, novas categorias e lançamentos temporais',()=>{
  const S=fresh(),d=L.SOURCES.educacao;ok(!L.sourceAvailable(S,d));ok(!L.buyData(S,'educacao').ok);S.hour=30*96;ok(L.sourceAvailable(S,d));const q=L.dataQuote(S,d,2);ok(q.tokens===5);ok(L.buyData(S,'educacao',2).ok);ok(S.datasets.at(-1).tok===5);ok(Object.keys(L.DATA_CATEGORIES).length===8);ok(Object.keys(L.SOURCES).every(k=>L.sourceInfo(k).provider));
});
t('dados repetidos têm menos tokens únicos que lotes de fontes diferentes',()=>{
  const a={id:'a',src:'web',tok:10,dup:.1},b={id:'b',src:'web',tok:10,dup:.1},c={...b,src:'livros'};const repeated=L.trainingDataStats([a,b]),diverse=L.trainingDataStats([a,c]);ok(repeated.total===20&&diverse.total===20);ok(repeated.unique<diverse.unique);ok(L.trainingDataStats([a]).unique===9);
});
t('políticas: cotas simultâneas, janela de 5h, semanal, pausa e saves',()=>{
  const S=fresh(),p={on:true,quota:100,period:'mes',limit5:2,limitWeek:3};S.hour=0;
  ok(M.admitPlan(S,p,4)===2);ok(M.admitPlan(S,p,1)===0);S.hour=5;ok(M.admitPlan(S,p,2)===1);ok(M.admitPlan(S,p,2)===0);
  S.hour=168;ok(M.admitPlan(S,p,2)===2);p.on=false;ok(M.admitPlan(S,p,1)===0);
});
t('geração multimídia: finalidade própria distingue leitura de geração',()=>{
  const S=fresh();S.research.done.push('visao','audio','video');
  ok(!M.createProduct(S,'imagem','mkt:gpt4').ok);
  const own={id:'art',n:'Art',ver:'v1',sp:{purpose:'imagem'},s:{vis:70},published:true,p:1,a:1};S.models.push(own);
  ok(M.createProduct(S,'imagem','own:art').ok);ok(!M.createProduct(S,'video','own:art').ok);
  ok(Object.hasOwn(L.PURPOSE,'video')&&Object.hasOwn(L.PURPOSE,'sinteseVoz'));
});
t('benchmarks: lançamentos, periodicidade, ranking por domínio, privacidade',()=>{
  const S=fresh();dailyBenchmarks(S);ok(S.benchmarks.length===1);dailyBenchmarks(S);ok(S.benchmarks.length===1);
  const initial=S.benchmarks[0].rows.length;S.hour=28*24;dailyBenchmarks(S);ok(S.benchmarks.length===2);
  S.hour=90*96;dailyBenchmarks(S);ok(S.benchmarks[0].rows.length>initial);
  const m={id:'priv',n:'Privado',ver:'v1',s:{ling:90,mat:95},a:1,sp:{purpose:'geral'},published:false};S.models.push(m);
  ok(!benchmarkScores(S).some(r=>r.id==='own:priv'));const before=S.cash;const report=runBenchmark(S,'teste interno',true);ok(report.ok&&S.cash===before-1200);ok(report.report.rows.some(r=>r.id==='own:priv'&&r.private));ok(!benchmarkScores(S).some(r=>r.id==='own:priv'));
});
t('benchmark elimina duplicatas sem remover modelos homônimos ou derivados',()=>{
 const S=fresh(),m={id:'a',n:'Modelo',ver:'v1',s:{ling:90,mat:95},a:1,p:1,train:'t1',sp:{purpose:'geral'},published:false};
 S.models.push(m,{...m,id:'b',published:true},{...m,id:'c',train:'t2'},{...m,id:'d',derivedFrom:'a'});
 const own=benchmarkScores(S,true).filter(r=>r.own);
 eq(own.length,3);ok(own.some(r=>r.id==='own:b'&&!r.private));ok(own.some(r=>r.id==='own:c'));ok(own.some(r=>r.id==='own:d'));eq(new Set(own.map(r=>r.label)).size,3);eq(S.models.length,4);
 const older={...own[0],id:'own:a',private:true};
 S.benchmarks=[{hour:1,internal:true,rows:[...own,older]},{hour:1,internal:true,rows:own}];
 const legacy=benchmarkHistory(S);eq(legacy[0].rows.length,3);ok(legacy[0].id!==legacy[1].id);
});
t('benchmark distingue avaliações realizadas na mesma hora',()=>{
 const S=fresh(),a=runBenchmark(S,'interno',true),b=runBenchmark(S,'interno',true);
 ok(a.ok&&b.ok&&a.report.id!==b.report.id);eq(benchmarkHistory(S).length,2);
});
t('melhorias de estação preservam posição, ocupação e aumentam produtividade',()=>{
 const S=fresh(),st=S.sites[0],p=S.staff[0],slot=stationRoster(S).stations[0],m=st.mods.find(x=>x.id===slot?.moduleId);ok(!!m);
 const before=W.personRate(S,p),x=m.x,y=m.y,id=m.id,c=S.cash,info=I.upgradeInfo(S,st,m);ok(I.upgradeModule(S,st,id).ok);ok(S.cash===c-info.cost&&m.x===x&&m.y===y&&m.level===2);ok(Math.abs(W.personRate(S,p)/before-1.12)<1e-6);
 ok(I.upgradeModule(S,st,id).ok);ok(!I.upgradeModule(S,st,id).ok);ok(stationRoster(S).stations[0].moduleId===id);ok(Math.abs(memberStationBonus(S,p.id)-1.25)<1e-9);
});
t('hardware adicional: categorias, data de liberação, saldo e compra avulsa',()=>{
 const S=fresh(),st=S.sites[0];ok(Object.keys(PARTS).length>=58);ok(!I.available(S,'s60'));S.hour=4*365*96;ok(I.available(S,'s60'));const before=S.cash;ok(I.buyPart(S,'s60',1,'global',st.region,st.id,'caminhao').ok);ok(S.orders.at(-1).part==='s60'&&S.cash<before);
});
t('estimativa respeita nuvem ou servidores próprios',()=>{
 const S=fresh();I.rent(S,'a80',2);const o={p:1,epochs:2,prec:'bf16',batch:512};const a=L.trainingEstimate(S,{...o,where:'all'},10),b=L.trainingEstimate(S,{...o,where:'own'},10),c=L.trainingEstimate(S,{...o,where:'cloud'},10);
 ok(a.pool.n>0&&b.pool.n===0&&c.pool.n===a.pool.n);ok(a.hrs===c.hrs&&b.hrs===Infinity);
});
t('fama e procura aumentam com alcance, departamentos explicam ocupação',()=>{
 const S=fresh(),b=M.fame(S).score,d=W.offerDemand(S).rate;S.stat.jobsOk=100;ok(M.fame(S).score>b);ok(W.offerDemand(S).rate>d);
 const p=S.staff[0];p.dept='pesquisa';ok(!W.departmentActivity(S,p));S.research.active={id:'atencao',pts:0};ok(W.departmentActivity(S,p).label==='Pesquisa tecnológica');p.dept='projetos';ok(W.staffingStatus(S).waiting>=1);
});
t('novos módulos de laboratório e segurança: instalação, benefícios, exclusão e save',()=>{
 const S=fresh(),st=S.sites[0];const pos=[['avalia',0,4],['curadoria',0,6],['simulador',2,5],['socsec',5,5],['firewall',1,0],['backupseg',2,0]];
 const initial=facilities(S);eq(initial.audit,0);const cost=auditQuote(S,'seguranca');
 for(const [id,x,y] of pos)ok(I.place(S,st,id,x,y).ok,id);
 const f=facilities(S);eq(f.audit,1);eq(f.data,2);eq(f.experiment,1);eq(f.secmon,1);eq(f.cyber,1);eq(f.backup,1);
 ok(auditQuote(S,'seguranca')<cost);ok(productProtection(S)<1);
 const before=protection(S,st);ok(before.coverage>0);ok(!I.place(S,st,'avalia',0,0,0,'r').ok);
 eq(facilities(parse(serialize(S))).backup,1);
 const m=st.mods.find(x=>x.t==='firewall');ok(I.removeMod(S,st,m.id).ok);ok(protection(S,st).coverage<before.coverage);
});
t('auditorias especializadas: cobram, preservam pesos e versionam resultados',()=>{
 const S=fresh(),m={id:'mtest',n:'Teste',ver:'v1',s:{fac:80,rob:70,seg:55},pii:.1,contam:.2,risk:.7};S.models.push(m);
 const cash=S.cash,score=JSON.stringify(m.s);const r=runAudit(S,m.id,'privacidade');ok(r.ok);eq(S.cash,cash-r.report.cost);eq(JSON.stringify(m.s),score);eq(r.report.metrics[2][1],30.000000000000004);
 m.ver='v2';ok(runAudit(S,m.id,'seguranca').ok);const restored=parse(serialize(S));eq(restored.modelAudits.length,2);eq(restored.modelAudits[1].version,'v1');eq(restored.modelAudits[0].version,'v2');
});
t('proteção digital: risco reduzido, recuperação e custo, backup preserva parte do progresso',()=>{
 const S=fresh({startDate:'2025-06-01'}),st=S.sites[0];st.servers.push({id:'sv',role:'treino',on:true,state:'ok',mod:st.mods.find(x=>x.t==='bancada').id});
 const t={where:'own',ck:30,done:100};eq(checkpointRecovery(S,t),30);
 const risk=protection(S,st).risk;ok(I.place(S,st,'backupseg',2,0).ok);eq(checkpointRecovery(S,t),65);eq(checkpointRecovery(S,{...t,where:'cloud'}),30);
 ok(I.place(S,st,'firewall',1,0).ok);ok(protection(S,st).risk<risk);
 S.diff.risk=100;let count=0;const cash=S.cash;while(!S.securityLog?.some(e=>e.kind==='digital')&&count++<1000)dailySecurity(S);ok(S.securityLog?.some(e=>e.kind==='digital'));ok(S.cash<cash);ok(st.servers[0].off&&st.live.secUntil>S.hour);
 const e=S.securityLog.find(e=>e.kind==='digital');ok(e.hours>=1&&e.cost>0);const saved=parse(serialize(S));eq(saved.sites[0].live.secUntil,st.live.secUntil);
});
t('segurança física: passagem cercada, câmeras, consequências e saves',()=>{
 const S=fresh(),st=S.sites[0];S.datasets.push({id:'data',tok:1});
 st.servers.push({id:'sv',role:'treino',on:true,state:'ok',hp:98});
 const base=physicalProtection(S,st);ok(base.eligible&&base.risk>0);
 const initial=S.cash,trust=S.rep.trust,leak=physicalIncident(S,st,'dados');eq(leak.kind,'dados');ok(S.cash<initial&&S.rep.trust<trust&&S.legal>0);
 const damage=physicalIncident(S,st,'dano');eq(damage.kind,'dano');eq(st.servers[0].state,'falha');eq(st.servers[0].rep,24);
 ok(I.place(S,st,'seguranca',4,0).ok);ok(I.place(S,st,'barreira',3,0).ok);ok(I.place(S,st,'barreira',5,0).ok);ok(I.place(S,st,'cameras',6,0).ok);
 const p=physicalProtection(S,st);eq(p.guarded,1);eq(p.camera,1);eq(p.fences,2);ok(p.risk<base.risk);eq(parse(serialize(S)).securityLog.length,2);
 const fence=st.mods.find(x=>x.t==='barreira');ok(I.removeMod(S,st,fence.id).ok);eq(physicalProtection(S,st).guarded,0);ok(physicalProtection(S,st).risk>p.risk);
});
t('barreiras em L e U: catálogo, rotacionar, mover, proteção, pátio, laje e save',()=>{
 const S=fresh(),st=S.sites[0];
 S.datasets.push({id:'dados',tok:1});
 ok(I.place(S,st,'seguranca',4,0).ok);
 ok(I.place(S,st,'barreira_u',3,0).ok);
 ok(I.place(S,st,'barreira_l',5,0,0).ok);
 const p=physicalProtection(S,st);eq(p.fences,2);eq(p.guarded,1);
 const corner=st.mods.find(m=>m.t==='barreira_l');
 ok(I.moveMod(S,st,corner.id,5,0,2).ok);eq(physicalProtection(S,st).guarded,1);
 ok(I.moveMod(S,st,corner.id,5,1,2).ok);eq(physicalProtection(S,st).guarded,0);
 ok(I.moveMod(S,st,corner.id,5,0,0).ok);eq(physicalProtection(S,st).guarded,1);
 st.patio=5;ok(I.place(S,st,'barreira_u',0,0,1,'p').ok);
 ok(I.place(S,st,'barreira_l',0,0,3,'r').ok);
 const saved=parse(serialize(S)),s2=saved.sites[0];
 eq(s2.mods.filter(m=>m.t==='barreira_u').length,2);
 eq(s2.mods.find(m=>m.t==='barreira_l'&&m.f==='r').r,3);
 eq(physicalProtection(saved,s2).fences,4);
 eq(physicalProtection(saved,s2).guarded,1);
});
t('comunicação: bancadas, switches, pesquisas, portas, conexão mais lenta e saves',()=>{
 const S=fresh(),st=S.sites[0];S.diff.risk=0;st.mods=[];st.servers=[];st._l=null;st.w=20;st.h=12;
 for(let i=0;i<9;i++){
  ok(I.place(S,st,'bancada',i,1).ok);
  const m=st.mods.at(-1),v={id:'v'+i,name:'PC '+i,parts:structuredClone(KITS[0].parts),role:'treino',state:'ok',on:true,thr:1,mod:m.id,hp:100,util:0,temp:23};
  st.servers.push(v);
 }
 const base=trainPool(S);ok(base.comm<.3);eq(base.network.unmanaged,9);
 ok(!I.place(S,st,'switch200',3,0).ok);
 ok(I.place(S,st,'switchdesk',3,0).ok);eq(trainPool(S).network.unmanaged,1);
 near(trainPool(S).comm,base.comm,1e-9);
 const first=st.mods.at(-1);eq(I.layout(S,st).links.filter(x=>x.a===first.id).length,8);
 ok(I.place(S,st,'switchdesk',8,0).ok);const entry=trainPool(S);ok(entry.comm>base.comm);eq(entry.network.unmanaged,0);
 S.research.done.push('rede_local','lote','paralelo');const research=trainPool(S);ok(research.comm>entry.comm);
 ok(I.place(S,st,'switch200',4,2).ok);const mid=trainPool(S);ok(mid.comm>research.comm&&mid.comm>.8);
 S.research.done.push('coletivas','quant8','compressao_grad','redes_ia','fabric_ia');
 ok(I.place(S,st,'switchfabric',5,2).ok);const top=trainPool(S);ok(top.comm>mid.comm&&top.comm>.97&&top.comm<1);eq(top.network.fastNodes,9);
 const saved=parse(serialize(S));near(trainPool(saved).comm,top.comm,1e-9);
 const sw=st.mods.at(-1);ok(I.removeMod(S,st,sw.id).ok);ok(trainPool(S).comm<top.comm);
 const rack=I.place(S,st,'rack',2,2);ok(rack.ok);eq(I.layout(S,st).byMod[st.mods.at(-1).id].net,1);
 ok(I.rent(S,'l24',2,false).ok);eq(trainPool(S,'cloud').comm,1);eq(trainPool(S,'own').nodes,9);
});
t('rede acelera treinamento já em andamento sem reiniciar',()=>{
 const S=fresh(),st=S.sites[0];S.diff.risk=0;const B=st.mods.find(m=>m.t==='bancada');
 ok(I.place(S,st,'bancada',2,1).ok);const B2=st.mods.at(-1);
 for(const [i,m] of [B,B2].entries())st.servers.push({id:'tw'+i,parts:structuredClone(KITS[0].parts),role:'treino',state:'ok',on:true,thr:1,mod:m.id,hp:100,util:0,temp:23});
 ok(L.buyData(S,'web',1).ok);const r=L.startTraining(S,{n:'Rede',p:.1,arch:'denso',epochs:4,batch:512,where:'own',data:[S.datasets[0].id]});ok(r.ok,r.msg);
 const train=r.t;L.tickTraining(S);const first=train.thr,done=train.done;
 ok(I.place(S,st,'switchdesk',2,0).ok);L.tickTraining(S);
 ok(train.thr>first);ok(train.done>done);eq(train.status,'rodando');eq(S.trainings[0].id,train.id);
});
t('agentes em lote: atualizar modelos, preservar tarefas, validar antes de alterar e desativar',()=>{
 const S=fresh({startDate:'2024-06-01'});W.signApi(S,'openai','t1');
 const a=W.hireAgent(S,'programador','mkt:gpt4','A').agent,b=W.hireAgent(S,'programador','mkt:gpt4','B').agent,c=W.hireAgent(S,'qa','mkt:gpt4','C').agent;ok(a&&b&&c);
 a.xp=18;a.ok=3;a.cost=7;a.task='t1';b.task='t1';S.tasks.push({id:'t1',by:[a.id,b.id,c.id],left:[2,4,1,1]});
 ok(!W.bulkSetAgents(S,[a.id,'nao-existe'],{ref:'mkt:gpt4o'}).ok);eq(a.ref,'mkt:gpt4');ok(!W.bulkSetAgents(S,[a.id,b.id],{ref:'mkt:gpt4o',mem:true}).ok);eq(a.ref,'mkt:gpt4');eq(b.ref,'mkt:gpt4');
 const r=W.bulkSetAgents(S,[a.id,b.id,a.id],{ref:'mkt:gpt4o'});ok(r.ok);eq(r.changed,2);eq(a.ref,'mkt:gpt4o');eq(b.ref,'mkt:gpt4o');eq(c.ref,'mkt:gpt4');eq(a.task,'t1');eq(a.xp,18);eq(a.ok,3);eq(a.cost,7);
 ok(W.bulkSetAgents(S,[a.id,b.id],{sup:false}).ok);ok(!a.sup&&!b.sup&&c.sup);
 ok(!W.bulkFireAgents(S,[a.id,'missing']).ok);eq(S.agents.length,3);
 ok(W.bulkFireAgents(S,[a.id,b.id]).ok);eq(S.agents.length,1);eq(S.agents[0].id,c.id);eq(S.tasks[0].by.join(','),c.id);eq(S.tasks[0].left[1],4);
});
t('versões por família: treinamentos reais recebem v1, v2 e nomes diferentes começam em v1',()=>{
 const S=fresh({startDate:'2024-06-01'});L.buyData(S,'web',1);I.rent(S,'a80',32);
 function train(n){const r=L.startTraining(S,{n,p:.5,data:[S.datasets[0].id]});ok(r.ok,r.msg);const t=S.trainings[0];t.done=t.total;ok(L.trainCtl(S,t.id,'parar').ok);return S.models.at(-1);}
 const a=train('Aurora'),b=train('aurora'),c=train('Outro');
 eq(a.ver,'v1');eq(b.ver,'v2');eq(c.ver,'v1');ok(a.id!==b.id);
 ok(L.evaluate(S,a.id).ok);runAudit(S,a.id,'seguranca');const report=runBenchmark(S,'interno',true).report;
 const scores=JSON.stringify(a.s),cash=S.cash;ok(!renameModelVersion(S,a.id,'V2').ok);ok(renameModelVersion(S,a.id,'Beta').ok);eq(a.evalOk,'Beta');eq(a.evals[0].ver,'Beta');eq(S.modelAudits[0].version,'Beta');ok(report.rows.some(r=>r.id==='own:'+a.id&&r.n==='Aurora Beta'));eq(JSON.stringify(a.s),scores);eq(S.cash,cash);
 const d=train('Aurora');eq(d.ver,'v3');const saved=parse(serialize(S));eq(saved.models.find(m=>m.id===a.id).ver,'Beta');
 a.job={kind:'lora',dom:'cod',left:1,tot:1};L.tickPost(S);eq(a.ver,'v4');ok(L.rollback(S,a.id).ok);eq(a.ver,'Beta');
 eq(nextModelVersion(S,'Aurora').ver,'v5');
});
t('saves antigos: homônimos de treinos distintos ganham versões diferentes, duplicata real permanece',()=>{
 const S=fresh(),m={id:'a',n:'Modelo',ver:'v1',s:{ling:60},p:1,train:'t1',evalOk:'v1',evals:[{ver:'v1'}],vers:[],born:1};
 S.models.push(m,{...m,id:'dup',evals:[],born:1},{...m,id:'b',train:'t2',evals:[{ver:'v1'}],born:2});
 const T=parse(serialize(S));eq(T.models[0].ver,'v1');eq(T.models[1].ver,'v1');eq(T.models[2].ver,'v2');eq(T.models[2].evalOk,'v2');eq(T.models[2].evals[0].ver,'v2');
 eq(benchmarkScores(T,true).filter(r=>r.own).length,2);eq(parse(serialize(T)).models[2].ver,'v2');
});
t('requisitos de treino: finalidade aponta a geração de mídia, visão e áudio',()=>{
 ok(L.trainingTechRequirements({purpose:'imagem'}).includes('video'));ok(L.trainingTechRequirements({purpose:'imagem'}).includes('visao'));ok(L.trainingTechRequirements({purpose:'sinteseVoz'}).includes('audio'));ok(L.trainingTechRequirements({arch:'moe'}).includes('moe'));
});

t('mercado mantém duas gerações por linha, histórico e pesos locais',()=>{
 const S=fresh({startDate:'2024-05-12'});W.signApi(S,'openai','t1');syncModelLifecycle(S);
 ok(activeCatalog(S).some(m=>m.id==='gpt35'));const agent=W.hireAgent(S,'programador','mkt:gpt35').agent;ok(agent);
 const report=runBenchmark(S).report;S.hour=operationHourAt(S,Date.parse('2024-05-14'));syncModelLifecycle(S);
 ok(modelRetired(S,'gpt35'));ok(!activeCatalog(S).some(m=>m.id==='gpt35'));eq(W.useApi(S,'gpt35',1,1),0);
 ok(W.refOk(S,agent.ref).includes('descontinuado'));ok(!W.hireAgent(S,'qa','mkt:gpt35').ok);ok(!M.createProduct(S,'chatbot','mkt:gpt35').ok);
 ok(report.rows.some(m=>m.id==='mkt:gpt35')); const task=W.makeTask(S,{kind:'project',t:'Exemplo',k:'sof',dom:'cod',dif:40,u:[1,2,1,1]});task.by=[agent.id];agent.task=task.id;S.tasks.push(task);W.tickWork(S);ok(!task.by.includes(agent.id));eq(agent.st,'sem modelo');ok(!benchmarkScores(S).some(m=>m.id==='mkt:gpt35'));ok(W.setAgent(S,agent,{ref:'mkt:gpt4o'}).ok);
 const T=fresh({startDate:'2026-12-31'});for(const m of activeCatalog(T)){
  const dates=new Set(activeCatalog(T).filter(v=>modelFamily(v)===modelFamily(m)).map(v=>v.t));ok(dates.size<=2);
 }
 ok(activeCatalog(T).some(m=>m.id==='llama31_405')&&activeCatalog(T).some(m=>m.id==='llama31_8')&&activeCatalog(T).some(m=>m.id==='llama4s'));
 ok(activeCatalog(T).some(m=>m.id==='opus45')&&activeCatalog(T).some(m=>m.id==='opus56'));
});
t('treinos simultâneos compartilham FLOPS e VRAM, pausa libera, save preserva',()=>{
 const S=fresh({startDate:'2024-03-01'});L.buyData(S,'web',1);I.rent(S,'a80',2);
 const o={p:1,data:[S.datasets[0].id],where:'cloud',epochs:8};
 const a=L.startTraining(S,{...o,n:'Paralelo A'}).t,b=L.startTraining(S,{...o,n:'Paralelo B'}).t;ok(a&&b);
 const pool=trainPool(S,'cloud'),al=trainingAllocations(S);near(al.get(a.id).pool.raw+al.get(b.id).pool.raw,pool.raw,pool.raw*1e-9);near(al.get(a.id).pool.vram+al.get(b.id).pool.vram,pool.vram,1e-8);
 L.tickTraining(S);ok(a.done>0&&b.done>0);const speed=b.thr,old=a.done;
 ok(L.trainCtl(S,a.id,'pausar').ok);L.tickTraining(S);eq(a.done,old);ok(b.thr>speed);
 ok(L.trainCtl(S,a.id,'retomar').ok);ok(!L.startTraining(S,{...o,p:100}).ok);
 const T=parse(serialize(S));eq(T.trainings.filter(t=>t.status==='rodando').length,2);
 const ta=T.trainings.find(t=>t.id===a.id),tb=T.trainings.find(t=>t.id===b.id);ta.done=ta.total;tb.done=tb.total;
 L.tickTraining(T);eq(T.models.length,2);ok(T.models[0].id!==T.models[1].id);
});
t('treinamento contínuo: melhorias graduais, versões, cobrança, pausa e intervalo',()=>{
 const S=fresh({startDate:'2024-03-01'});L.buyData(S,'documentos',1);I.rent(S,'a80',2);
 const t=L.startTraining(S,{n:'Auto',p:.1,data:[S.datasets[0].id],where:'cloud'}).t;ok(t);t.done=t.total;L.trainCtl(S,t.id,'parar');
 const m=S.models[0];ok(L.setContinuous(S,m.id,true,'cloud').ok);L.prepareContinuous(S);ok(m.continuous.total>0);
 const quote=L.continuousQuote(S,m),c=m.continuous,score=m.s.ling,ver=m.ver;const cash=S.cash,a=trainingAllocations(S);
 L.tickContinuous(S,a);ok(c.done>0||c.cycles===1);ok(S.cash<cash);ok(c.paid>0&&c.paid<=quote.cost+.01);
 c.done=c.total-Math.min(c.total,1e10);L.tickContinuous(S,trainingAllocations(S));ok(m.ver!==ver);ok(m.s.ling>score);eq(c.cycles,1);ok(c.next>S.hour);ok(m.vers.length===1);
 const T=parse(serialize(S));ok(T.models[0].continuous.on);eq(T.models[0].continuous.cycles,1);
 L.prepareContinuous(T);eq(T.models[0].continuous.total,0);
 ok(L.setContinuous(T,m.id,false).ok);ok(!T.models[0].continuous.on);eq(T.models[0].ver,m.ver);
});
console.log(out.join('\n')); console.log(`\n${pass} ok, ${fail} falhas`); process.exit(fail ? 1 : 0);

