import {calendarDuration} from './calendar.js';
import {recordDelivered} from './hud-metrics.js';
import { stationSlots, memberStationBonus } from './stations.js';
// Trabalho: contratos de IA, agentes, encomendas, fluxo planejar→implementar→testar→revisar e RH.
import { AGENT_ROLES, ROLES, TRAITS, DEPTS } from '../data/people.js';
import { PLANS, API_TIERS, MODEL, LIC } from '../data/models.js';
import { JOBS, CLIENTS } from '../data/market.js';
import { REGIONS } from '../data/regions.js';
import { MODULES } from '../data/hardware.js';
import { makePerson } from './state0.js';
import { rnd, rr, pick, uid, post, can, no, yes, note, emit, idx, has, now, day, clamp, sum, sig, inflation, frontier } from './core.js';
import { getModel, hosting, canHost } from './compute.js';
import { layout } from './infra.js';
import { fame } from './market.js';
import { marketRefError, modelActive, modelRetired } from './model-lifecycle.js';

// ======================= APIs e assinaturas
export const apiPrice = (S, id, dir) => MODEL[id][dir === 'in' ? 'pin' : 'pout'] * idx(S, 'apiPrice') * Math.pow(.9, Math.max(0, (now(S) - MODEL[id].t) / 31536e6));
/** Custo de API = tokens de entrada × tarifa de entrada + tokens de saída × tarifa de saída (por milhão) */
export function apiCost(S, id, inM, outM, o = {}) {
  const T = API_TIERS.find(t => t.id === (o.tier || S.apis[MODEL[id].v]?.tier || 't1'));
  const hit = o.cache ? .5 : 0, c = inM * (1 - hit) * apiPrice(S, id, 'in') + inM * hit * apiPrice(S, id, 'in') * .4 + outM * apiPrice(S, id, 'out');
  return c * (1 - T.disc) * (o.batch ? .5 : 1);
}
export function signApi(S, v, tier) {
  const T = API_TIERS.find(t => t.id === tier); if (!T) return no('Nível inválido.'); const old = S.apis[v];
  S.apis[v] = { tier, since: old?.since ?? S.hour, m: old?.m || { in: 0, out: 0, cost: 0 }, h: 0, all: old?.all || 0 }; return yes(`API contratada no nível ${T.n}.`);
}
export function dropApi(S, v) { const A = S.apis[v]; if (!A) return no('Sem contrato.'); settleApi(S, v); delete S.apis[v]; return yes('Contrato encerrado e consumo faturado.'); }
/** Consome tokens (milhões). Devolve a fração atendida: contrato, limite por hora e disponibilidade importam */
export function useApi(S, id, inM, outM, o = {}) {
  const M = MODEL[id], A = S.apis[M?.v]; if (!A || M.lic !== 'prop' && !M.pin || !modelActive(S,id)) return 0;
  if (S.events.some(e => e.apiDown && e.vendor === M.v)) return 0;
  const T = API_TIERS.find(t => t.id === A.tier), tot = inM + outM; if (tot <= 0) return 1;
  const f = clamp((T.mtph - A.h) / tot, 0, 1); if (f <= 0) return 0; A.h += tot * f;
  const c = apiCost(S, id, inM * f, outM * f, { cache: has(S, 'cache'), ...o }); A.m.in += inM * f; A.m.out += outM * f; A.m.cost += c; A.all += c; post(S, 'apis', -c);
  S.stat.tokIn += inM * f; S.stat.tokOut += outM * f; return f;
}
function settleApi(S, v) { const A = S.apis[v], T = API_TIERS.find(t => t.id === A.tier), miss = Math.max(0, T.commit - A.m.cost); if (miss) post(S, 'apis', -miss); return miss; }
export function monthlyApis(S) { for (const v in S.apis) { const A = S.apis[v], miss = settleApi(S, v); A.last = { ...A.m, miss }; if (miss > 1) note(S, 'info', `Consumo mínimo de API não atingido: US$ ${Math.round(miss)} cobrados.`, 'modelos'); A.m = { in: 0, out: 0, cost: 0 }; } }

export function subscribe(S, v, plan, seats) {
  const P = PLANS.find(p => p.id === plan); seats = Math.floor(seats); if (!P || !(seats > 0)) return no('Assentos inválidos.'); if (P.min && seats < P.min) return no(`Este plano exige ao menos ${P.min} assentos.`);
  const c = P.price * seats; if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'planos', -c);
  S.subs = S.subs.filter(s => s.v !== v); S.subs.push({ v, plan, seats, used: 0, renew: S.hour + 730, auto: true }); return yes(`${seats} assento(s) ${P.n}. Renova todo mês.`);
}
export const unsubscribe = (S, v) => { S.subs = S.subs.filter(s => s.v !== v); return yes('Assinatura cancelada.'); };
/** Ganho de produtividade das pessoas com assistentes por assinatura (assentos e cota) */
export function subBoost(S) { let left = S.staff.length, b = 0; for (const s of [...S.subs].sort((a, b) => PLANS.find(p => p.id === b.plan).boost - PLANS.find(p => p.id === a.plan).boost)) { const P = PLANS.find(p => p.id === s.plan), k = Math.min(left, s.seats), q = s.used < P.msgs * s.seats ? 1 : .15; b += k * P.boost * q; left -= k; } return S.staff.length ? b / S.staff.length : 0; }

// ======================= agentes
export const refOk = (S, ref) => { const m = getModel(S, ref); if (!m) return 'Modelo inexistente.'; if(!m.own&&m.m.mediaPurpose)return 'Modelo especializado em geração de mídia: use em Produtos.'; if (!m.own && LIC[m.lic] && !LIC[m.lic].com) return 'Licença de pesquisa: uso comercial proibido.'; const archived=ref.startsWith('mkt:')&&modelRetired(S,m.m.id);const retired=marketRefError(S,ref,{local:true});if(retired)return retired; if (m.m.pin && ref.startsWith('mkt:')&&!archived) { return S.apis[m.m.v] ? '' : 'Contrate a API do fornecedor antes.'; } const h = hosting(S)[ref]; return h?.fits ? '' : 'Hospede este modelo em um servidor de inferência.'; };
export function hireAgent(S, role, ref, name) {
  if (!AGENT_ROLES[role]) return no('Função inválida.'); const bad = refOk(S, ref); if (bad) return no(bad); if (S.agents.length >= agentCap(S)) return no('Sem estações livres: cada estação comporta 1 pessoa e 2 agentes simultaneamente.');
  const a = { id: uid(S, 'a'), n: (name || `${AGENT_ROLES[role].n} ${S.agents.filter(x => x.role === role).length + 1}`).slice(0, 26), role, ref, tools: has(S, 'ferramentas'), rag: false, mem: false, sup: true, xp: 0, ok: 0, bad: 0, tok: 0, cost: 0, task: null, st: 'livre' };
  S.agents.push(a); emit('sites'); return yes(`${a.n} entrou em operação.`, { agent: a });
}
export const desks = S => stationSlots(S).length;
export const agentCap = S => desks(S) * 2;
export function fireAgent(S, id) { const a = S.agents.find(x => x.id === id); if (!a) return no('Agente não encontrado.'); release(S, a); S.agents = S.agents.filter(x => x.id !== id); emit('sites'); return yes('Agente desativado.'); }
function agentChangeError(S,o) {
  if(o.ref){const bad=refOk(S,o.ref);if(bad)return bad;}
  if(o.tools&&!has(S,'ferramentas'))return 'Pesquise Uso de ferramentas.';
  if(o.rag&&!has(S,'rag'))return 'Pesquise RAG.';
  if(o.mem&&!has(S,'memoria'))return 'Pesquise Memória externa.';
  return '';
}
export function setAgent(S,a,o) {
  const bad=agentChangeError(S,o);if(bad)return no(bad);
  Object.assign(a,o);if(o.ref&&a.st==='sem modelo')a.st=a.task?'trabalhando':'livre';
  return yes('Agente atualizado.');
}
export function selectedAgents(S,ids) {
  const unique=new Set(Array.isArray(ids)?ids:[]),agents=S.agents.filter(a=>unique.has(a.id));
  return agents.length&&agents.length===unique.size?agents:null;
}
export function bulkSetAgents(S,ids,change) {
  const agents=selectedAgents(S,ids);if(!agents)return no('Selecione agentes válidos.');
  const o=Object.fromEntries(Object.entries(change||{}).filter(([k])=>['ref','tools','rag','mem','sup'].includes(k)));
  if(!Object.keys(o).length)return no('Escolha uma alteração.');
  if(Object.hasOwn(o,'ref')&&(typeof o.ref!=='string'||!o.ref))return no('Modelo inválido.');
  for(const k of ['tools','rag','mem','sup'])if(Object.hasOwn(o,k)&&typeof o[k]!=='boolean')return no('Configuração inválida.');
  const bad=agentChangeError(S,o);if(bad)return no(bad);
  let changed=0;
  for(const a of agents){if(Object.entries(o).some(([k,v])=>a[k]!==v)){setAgent(S,a,o);changed++;}}
  return yes(changed+' agente(s) atualizado(s). Experiência, histórico e tarefas preservados.',{changed});
}
export function bulkFireAgents(S,ids) {
  const agents=selectedAgents(S,ids);if(!agents)return no('Selecione agentes válidos.');
  const keys=new Set(agents.map(a=>a.id));
  for(const a of agents)release(S,a);
  S.agents=S.agents.filter(a=>!keys.has(a.id));emit('sites');
  return yes(agents.length+' agente(s) desativado(s). Tarefas continuam na fila.',{removed:agents.length});
}
export function supervision(S) { const q = deptPower(S, 'qualidade', 'seg') + .25 * S.staff.filter(p => p.role === 'fundador').length; return clamp(q * 5 / Math.max(1, S.agents.filter(a => a.sup).length), 0, 1); }
/** Probabilidade de uma etapa sair correta, comparando a competência com a dificuldade */
export function agentQuality(S, a, dif, dom) {
  const m = getModel(S, a.ref); if (!m) return 0; const R = AGENT_ROLES[a.role], h = hosting(S)[a.ref], bits = h ? h.bits : 16;
  const base = (m.s[R.dom] * .55 + (m.s[dom] || m.s[R.dom]) * .45) * (bits === 4 ? (has(S, 'quant4') ? .955 : .93) : bits === 8 ? (has(S, 'quant8') ? 1 : .985) : 1);
  return base + (a.tools ? 6 : 0) + (a.rag && (dom === 'fac' || dom === 'cie' || a.role === 'suporte') ? 8 : a.rag ? 2 : 0) + (a.mem ? Math.min(6, a.xp / 12) : 0) + (a.sup ? supervision(S) * 7 : 0) + (S.specBonus.agente || 0) * 60 - (a.role === 'planejador' ? 4 : 0);
}
export const pOk = (skill, dif) => clamp(sig((skill - dif + 9) / 8), .03, .985);
export const TOK_UNIT = { in: .22, out: .035 };

/** Um agente trabalha uma hora: consome tokens e devolve o esforço realizado */
function agentHour(S, a, task) {
  const m = getModel(S, a.ref); if (!m) return 0; const speed = clamp(Math.sqrt((m.own || !m.m.tps || modelRetired(S,m.m.id) ? hosting(S)[a.ref]?.single || 0 : m.m.tps) / 60), .35, 1.4), u = .85 * speed * memberStationBonus(S,a.id,true), reuse = a.mem ? .82 : 1;
  const i = TOK_UNIT.in * u * reuse * (a.rag ? 1.25 : 1) * (a.sup ? 1.05 : 1), o = TOK_UNIT.out * u, f = askModel(S, a.ref, i, o), c0 = f.cost;
  if (!f.f) { a.st = 'sem modelo'; return 0; } a.tok += (i + o) * f.f; a.cost += c0; S.stat.agentsCost += c0; if (task) task.spent += c0; a.st = 'trabalhando'; return u * f.f;
}
/** Encaminha tokens para a API contratada ou para o próprio cluster */
export function askModel(S, ref, inM, outM, o) {
  const m = getModel(S, ref); if (!m) return { f: 0, cost: 0 };
  if (!m.own && m.m.pin&&!modelRetired(S,m.m.id)) { const A = S.apis[m.m.v], b = A ? A.all : 0, f = useApi(S, m.m.id, inM, outM, o); return { f, cost: (S.apis[m.m.v]?.all || 0) - b }; }
  const h = hosting(S)[ref]; if (!h?.cap) return { f: 0, cost: 0 }; const need = outM + inM / 8 * (has(S, 'cache') ? .7 : 1); h.used = h.used || 0; const f = clamp((h.cap - h.used) / need, 0, 1); h.used += need * f; S.stat.tokIn += inM * f; S.stat.tokOut += outM * f; return { f, cost: 0 };
}

// ======================= pessoas
export const personRate = (S, p) => { if (S.strike) return 0; const T = TRAITS[p.trait]; return 8 / 24 * 5 / 7 * clamp(.35 + p.energy / 130, .3, 1.1) * clamp(.55 + p.mood / 160, .5, 1.1) * T.v * (1 + subBoost(S)) * (S._deskOk ?? 1) * memberStationBonus(S,p.id); };
export function deptPower(S, dept, skill) { return sum(S.staff.filter(p => p.dept === dept), p => p.sk[skill || DEPTS[dept].sk] / 60 * clamp(.4 + p.energy / 140, .3, 1.1) * clamp(.55 + p.mood / 160, .5, 1.1) * (S.strike ? 0 : 1) * (S._deskOk ?? 1) * (1 + subBoost(S)) * memberStationBonus(S,p.id)); }
export function refreshPool(S) {
  const roles = Object.keys(ROLES).filter(r => r !== 'fundador'); S.pool = [];
  for (let i = 0; i < 9 + (S.staff.some(p => p.role === 'rh') ? 5 : 0); i++) { const k = rnd(S), p = makePerson(S, pick(S, roles), S.rep.trust / 60 + (S.staff.some(p => p.role === 'rh') ? .4 : 0), k < .68 ? 'fixo' : k < .86 ? 'temp' : 'terceiro'); p.sal = Math.round(p.sal * REGIONS[S.company.region].labor * idx(S, 'talento') * inflation(S) * S.diff.cost / 50) * 50; S.pool.push(p); }
}
export function hire(S, id) {
  const i = S.pool.findIndex(p => p.id === id); if (i < 0) return no('Candidato não está mais disponível.'); const p = S.pool[i], fee = Math.round(p.sal * .25); if (!can(S, fee)) return no('Caixa insuficiente para a contratação.');
  if (S.challenge === 'enxuta' && S.staff.length >= 3) return no('Este desafio limita a equipe a 3 pessoas.');
  post(S, 'rh', -fee); S.pool.splice(i, 1); if (p.kind === 'temp') p.until = S.hour + 120 * 24; p.since = S.hour; S.staff.push(p); emit('sites'); emit('sfx', 'hire'); return yes(`${p.n} entrou para a equipe.`, { person: p });
}
export function fire(S, id) { const p = S.staff.find(x => x.id === id); if (!p || p.role === 'fundador') return no('Não é possível.'); const c = p.kind === 'fixo' ? p.sal * 1.2 : 0; if (!can(S, c)) return no('Caixa insuficiente para a rescisão.'); post(S, 'rh', -c); release(S, p); S.staff = S.staff.filter(x => x !== p); for (const q of S.staff) q.mood -= 4; S.society[S.company.region].groups.trabalhadores.tmp -= 3; emit('sites'); return yes(`${p.n} saiu da empresa.`); }
export function promote(S, p) { if (p.xp < 100 * p.lvl) return no('Ainda precisa acumular experiência nesta função.'); p.xp = 0; p.lvl++; p.sal = Math.round(p.sal * 1.14 / 50) * 50; p.mood = Math.min(100, p.mood + 14); const k = Object.entries(p.sk).sort((a, b) => b[1] - a[1])[0][0]; p.sk[k] = Math.min(99, p.sk[k] + 6); return yes(`${p.n} foi promovido(a) ao nível ${p.lvl}.`); }
export function train(S, p, skill) { const c = Math.round(700 * inflation(S)); if (p.course) return no('Já está em um curso.'); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'rh', -c); p.course = { skill, left: 14 }; return yes(`${p.n} iniciou uma formação de ${calendarDuration(14*24)} de calendário.`); }
export function raise(S, p) { p.sal = Math.round(p.sal * 1.08 / 50) * 50; p.mood = Math.min(100, p.mood + 12); return yes('Salário reajustado em 8%.'); }
export function vacation(S, p) { if (p.off) return no('Já está de folga.'); p.off = 10; release(S, p); return yes(`${p.n} vai descansar ${calendarDuration(10*24)} de calendário.`); }
const release = (S, w) => { for (const t of S.tasks) if (t.by) t.by = t.by.filter(id => id !== w.id); w.task = null; };

export function dailyStaff(S) {
  const d = desks(S), L = S.sites.filter(s => !s.building).map(s => layout(S, s)); S._deskOk = d >= S.staff.length ? 1 : (d + (S.staff.length - d) * .5) / Math.max(1, S.staff.length);
  const rest = sum(L, l => l.rest) / Math.max(1, S.staff.length), joy = Math.sqrt(sum(L, l => l.joy)), learn = sum(L, l => l.learn) ? 1.35 : 1, mentor = S.staff.some(p => TRAITS[p.trait].mentor) ? 1.2 : 1, hot = S.sites[0].live.room > 30;
  for (const p of S.staff) {
    if (p.role !== 'fundador') post(S, 'salarios', -p.sal / 30);
    if (p.off > 0) { p.off--; p.energy = Math.min(100, p.energy + 9); p.mood = Math.min(100, p.mood + 1.5); continue; }
    const busy = departmentActivity(S,p) ? 1 : .3, load = busy * 2.3 * (TRAITS[p.trait].calm || 1); p.energy = clamp(p.energy - load + 1.9 + Math.min(2.4, rest * .8) + (p.energy < 25 ? .8 : 0), 5, 100);
    const pay = p.role === 'fundador' ? 0 : (p.sal / (ROLES[p.role].sal * REGIONS[S.company.region].labor * idx(S, 'talento') * inflation(S)) - .85) * 14, tgt = 58 + joy * 2 + pay + (p.energy - 55) * .4 + (S.rep.trust - 50) * .2 - (S._deskOk < 1 ? 9 : 0) - (hot ? 12 : 0); p.mood += (clamp(tgt, 5, 100) - p.mood) * .05;
    if (busy === 1) { p.xp += .55; const k = Object.entries(ROLES[p.role].sk).sort((a, b) => b[1] - a[1])[0][0]; p.sk[k] = Math.min(98, p.sk[k] + .018 * learn * mentor * (TRAITS[p.trait].learn || 1)); }
    if (p.course && --p.course.left <= 0) { p.sk[p.course.skill] = Math.min(98, p.sk[p.course.skill] + 7); note(S, 'bom', `${p.n} concluiu a formação.`, 'pessoas'); p.course = null; }
    if (p.role !== 'fundador' && (p.mood < 28 && rnd(S) < .03 || p.kind === 'temp' && p.until && p.until <= S.hour)) { p.leave = 1; note(S, p.kind === 'temp' ? 'info' : 'ruim', p.kind === 'temp' ? `Contrato temporário de ${p.n} terminou.` : `${p.n} pediu demissão. Motivos: cansaço, salário ou ambiente.`, 'pessoas'); }
  }
  for (const p of S.staff.filter(x => x.leave)) release(S, p); if (S.staff.some(x => x.leave)) { S.staff = S.staff.filter(x => !x.leave); emit('sites'); }
  const w = S.staff.filter(p => p.role !== 'fundador'); if (!S.strike && w.length >= 4 && sum(w, p => p.mood) / w.length < 32) { S.strike = 1; note(S, 'alerta', 'Greve! A equipe parou por melhores condições. Negocie em Pessoas.', 'pessoas'); emit('sfx', 'alarm'); }
  if (day(S) % 14 === 0 || !S.pool.length) refreshPool(S);
  for (const s of S.subs) { const P = PLANS.find(p => p.id === s.plan); s.used += Math.min(s.seats, S.staff.length) * 55; if (s.renew <= S.hour) { s.used = 0; s.renew += 730; post(S, 'planos', -P.price * s.seats); } }
}
export function settleStrike(S, how) {
  if (!S.strike) return no('Não há greve.'); const w = S.staff.filter(p => p.role !== 'fundador');
  if (how === 'acordo') for (const p of w) { p.sal = Math.round(p.sal * 1.08 / 50) * 50; p.mood = Math.max(p.mood, 58); p.energy = Math.max(p.energy, 65); } else for (const p of w) { p.off = 6; p.mood = Math.max(p.mood, 46); }
  S.strike = 0; return yes(how === 'acordo' ? 'Acordo fechado: reajuste de 8% e jornada revista.' : 'Acordo parcial: 6 dias operacionais (1d 12h de calendário) de folga coletiva. Os salários seguem na pauta.');
}

// ======================= encomendas e tarefas
export function makeOffer(S) {
  const lim = 36 + S.stat.jobsOk * 1.6 + S.staff.length * 2.5 + (frontier(S) - 40) * .35, list = JOBS.filter(j => j.dif <= lim && j.dif >= lim - 45), J = pick(S, list.length ? list : JOBS.slice(0, 3)), k = rr(S, .8, 1.3), u = J.u.map(x => Math.max(1, Math.round(x * k))), U = sum(u);
  const dif = Math.round(J.dif + rr(S, -4, 4) + Math.max(0, frontier(S) - 50) * .25), pay = Math.round(U * (38 + J.dif * .75) * rr(S, .88, 1.18) * inflation(S) * (.8 + S.rep.trust / 250) / 10) * 10;
  return { id: uid(S, 'j'), t: J.t.replace('{cli}', pick(S, CLIENTS)), k: J.k, dom: J.dom, u, dif, pay, days: Math.round(10 + U * .7 * rr(S, .9, 1.4)), exp: S.hour + Math.round(rr(S, 9, 20)) * 24, soc: J.soc || 0, priv: J.priv || 0 };
}
export function offerDemand(S){
  const com=deptPower(S,'comercial','neg'),recognition=fame(S).score;
  const rate=clamp((.5+com*.55+S.rep.trust/260)*(1+recognition/100)*(S.specBonus.jobs||1)*idx(S,'demanda')*S.diff.demand,0,12);
  return {rate,cap:Math.ceil(6+com*2+recognition/10),com,recognition};
}
export function departmentActivity(S,p){
  if(p.off||S.strike)return null;
  if(p.task)return {label:'Tarefa de projeto',stage:1};
  const d=p.dept, activeProducts=S.products.some(x=>x.state==='ativo');
  if(d==='comercial')return {label:'Buscando clientes',stage:1};
  if(d==='gestao')return {label:'Gestão administrativa',stage:1};
  if(d==='pesquisa'&&S.research.active)return {label:'Pesquisa tecnológica',stage:3};
  if(d==='modelos'&&(S.trainings.some(t=>t.status==='rodando')||S.datasets.some(x=>x.work)||S.models.some(x=>x.job)))return {label:'Dados e treinamento',stage:2};
  if(d==='qualidade'&&(S.tasks.length||activeProducts))return {label:'Auditoria e supervisão',stage:4};
  if(d==='infra'&&S.sites.some(s=>s.servers.length))return {label:'Monitorando servidores',stage:3};
  if(d==='suporte'&&activeProducts)return {label:'Atendimento ao cliente',stage:2};
  return null;
}
export function staffingStatus(S){
  const project=S.staff.filter(p=>p.dept==='projetos'),off=S.staff.filter(p=>p.off||S.strike),active=project.filter(p=>p.task&&!p.off&&!S.strike),waiting=project.filter(p=>!p.task&&!p.off&&p.energy>12&&!S.strike),passive=S.staff.filter(p=>p.dept!=='projetos'&&departmentActivity(S,p)),idleDepart=S.staff.filter(p=>p.dept!=='projetos'&&!p.off&&!S.strike&&!departmentActivity(S,p)),tired=project.filter(p=>!p.task&&!p.off&&!S.strike&&p.energy<=12);
  return {project:project.length,active:active.length,waiting:waiting.length,passive:passive.length,idleDepart:idleDepart.length,off:off.length,tired:tired.length,agentsBusy:S.agents.filter(a=>a.task).length,offers:S.offers.length,work:S.tasks.length,blocked:S.tasks.filter(t=>t.wait||!t.by.length).length};
}
export function dailyOffers(S) {
  S.offers = S.offers.filter(o => o.exp > S.hour); const {rate,cap}=offerDemand(S), trials=Math.max(4,Math.ceil(rate));
  for (let i = 0; i < trials; i++) if (rnd(S) < rate / trials && S.offers.length < cap) S.offers.push(makeOffer(S));
  if (S.flow.auto) for (const o of [...S.offers]) if (S.tasks.filter(t => t.kind === 'job').length < Math.max(2, S.agents.length + S.staff.filter(p => p.dept === 'projetos').length)) acceptOffer(S, o.id);
}
export function makeTask(S, o) { return { id: uid(S, 't'), kind: o.kind, t: o.t, k: o.k, dom: o.dom, dif: o.dif, u: o.u.slice(), left: o.u.slice(), st: 0, by: [], round: 0, bugs: 0, spent: 0, spentH: 0, start: S.hour, pay: o.pay || 0, due: o.days ? S.hour + o.days * 24 : 0, soc: o.soc, priv: o.priv, ref: o.ref, log: [], wait: null, cfg: { ...S.flow, who: { ...S.flow.who } }, sk: [], files: 0 }; }
export function acceptOffer(S, id) { const i = S.offers.findIndex(o => o.id === id); if (i < 0) return no('Proposta expirada.'); const o = S.offers.splice(i, 1)[0]; S.tasks.push(makeTask(S, { ...o, kind: 'job' })); return yes(`Encomenda aceita: ${o.t}.`); }
export const ST = ['plano', 'fazer', 'testar', 'revisar'];
const tlog = (S, t, who, x) => { t.log.unshift({ h: S.hour, w: who, x }); if (t.log.length > 24) t.log.length = 24; };
const canAgent = (a, t) => { const R = AGENT_ROLES[a.role], s = ST[t.st]; return R.st.includes(s) && (s !== 'fazer' || R.kind === t.k || t.k === 'edu' && a.role === 'designer' || R.kind === 'sof' && t.k === 'dad'); };
export function cancelTask(S, id) { const t = S.tasks.find(x => x.id === id); if (!t) return no('Tarefa inexistente.'); freeTask(S, t); S.tasks = S.tasks.filter(x => x !== t); if (t.kind === 'job') { S.rep.trust = Math.max(0, S.rep.trust - 1.5); S.stat.jobsBad++; } if (t.kind === 'product') S.products = S.products.filter(p => p.id !== t.ref || p.state !== 'obra'); return yes('Tarefa cancelada.'); }
function freeTask(S, t) { for (const w of [...S.agents, ...S.staff]) if (w.task === t.id) { w.task = null; if (w.st) w.st = 'livre'; } t.by = []; }
export function decideTask(S, id, how) {
  const t = S.tasks.find(x => x.id === id); if (!t?.wait) return no('Nada a decidir.'); const w = t.wait; t.wait = null;
  if (how === 'entregar') { finish(S, t); return yes('Entrega liberada.'); } if (how === 'orcamento') { t.cfg.budget *= 2; t.cfg.rounds += 2; tlog(S, t, 'Você', 'ampliou orçamento e rodadas'); return yes('Orçamento dobrado e 2 rodadas extras.'); }
  if (how === 'humano') { t.cfg.who = { plano: 'humano', fazer: 'humano', testar: 'humano', revisar: 'humano' }; t.cfg.rounds += 2; tlog(S, t, 'Você', 'passou a tarefa para pessoas'); return yes('Tarefa escalada para a equipe humana.'); } t.wait = w; return no('Opção inválida.');
}

export function tickWork(S) {
  for (const v in S.apis) S.apis[v].h = 0;
  for(const a of S.agents)if(a.ref?.startsWith('mkt:')&&marketRefError(S,a.ref,{local:true})){release(S,a);a.st='sem modelo';}
  const free = S.agents.filter(a => !a.task && AGENT_ROLES[a.role].st[0] !== 'atender' && a.role !== 'infra'), ppl = S.staff.filter(p => p.dept === 'projetos' && !p.task && !p.off && p.energy > 12);
  for (const t of S.tasks) {
    if (t.end || t.wait) continue; const s = ST[t.st], cap = s === 'fazer' ? (has(S, 'orquestra') ? 3 : t.kind === 'product' ? 2 : 1) + (t.u[1] > 40 ? 1 : 0) : 1, W = t.cfg.who[s];
    while (t.by.length < cap) {
      let w = null; if (W !== 'humano') { const i = free.findIndex(a => canAgent(a, t) && !refOk(S, a.ref)); if (i >= 0) w = free.splice(i, 1)[0]; }
      if (!w && W !== 'agente' && ppl.length && !(t.by.length && s !== 'fazer')) { ppl.sort((a, b) => skillFor(b, t) - skillFor(a, t)); w = ppl.shift(); }
      if (!w) break; w.task = t.id; t.by.push(w.id);
    }
  }
  const meet = S.sites.some(x => !x.building && layout(S, x).meet);
  for (const t of S.tasks) {
    if (t.end || t.wait || !t.by.length) continue; const s = ST[t.st];
    const kinds = new Set(t.by.map(id => S.staff.find(p => p.id === id)?.role).filter(Boolean)), team = 1 + (kinds.size > 1 ? .12 : 0) * (meet ? 2 : 1);
    for (const id of t.by) {
      const a = S.agents.find(x => x.id === id), p = a ? null : S.staff.find(x => x.id === id); if (!a && !p) { t.by = t.by.filter(x => x !== id); break; }
      const u = a ? agentHour(S, a, t) : personRate(S, p) * (.5 + skillFor(p, t) / 100) * 1.25 * team * (t.kind === 'product' ? S.specBonus.build || 1 : 1); if (p) t.spentH += u * 0 + p.sal / 730;
      t.left[t.st] -= u; if (t.left[t.st] <= 0) { stageDone(S, t, a, p); break; }
    }
    if (!t.wait && t.spent > t.cfg.budget) { t.wait = 'orcamento'; freeTask(S, t); tlog(S, t, 'Sistema', 'orçamento de tokens esgotado'); note(S, 'alerta', `${t.t}: orçamento de tokens esgotado.`, 'trabalho'); }
    if (!t.wait && S.hour - t.start > t.cfg.timeout * 24 && !t.late) { t.late = 1; tlog(S, t, 'Sistema', 'prazo interno excedido'); note(S, 'alerta', `${t.t}: passou do prazo interno.`, 'trabalho'); }
  }
  S.tasks = S.tasks.filter(t => !t.end);
}
export const skillFor = (p, t) => { const s = ST[t.st], k = s === 'plano' ? (p.sk.neg + p.sk.sof) / 2 + 10 : s === 'testar' || s === 'revisar' ? Math.max(p.sk.seg, p.sk[t.k] || 0) : t.k === 'edu' ? Math.max(p.sk.des, p.sk.pes) : p.sk[t.k] || 20; return k * TRAITS[p.trait].q; };
function stageDone(S, t, a, p) {
  const s = ST[t.st], who = a ? a.n : p.n, sk = a ? agentQuality(S, a, t.dif, t.dom) : skillFor(p, t) + 14 + subBoost(S) * 30, ok = rnd(S) < pOk(sk, t.dif); t.files++; t.by.forEach(id => { const w = S.agents.find(x => x.id === id); if (w) w.xp++; });
  freeTask(S, t); if (a) { a[ok ? 'ok' : 'bad']++; }
  if (s === 'plano') { t.plan = ok; if (!ok) t.dif += 5; tlog(S, t, who, ok ? 'entregou plano.md com critérios claros' : 'entregou um plano incompleto'); }
  if (s === 'fazer') { const b = ok ? 0 : 1 + (rnd(S) < .4 ? 1 : 0); t.bugs += b; t.real = (t.real || 0) + 1; tlog(S, t, who, `enviou entrega_v${t.round + 1}`); }
  if (s === 'testar' || s === 'revisar') {
    const found = t.bugs > 0 && rnd(S) < clamp((sk - t.dif + 30) / 50, .15, .95), fp = !t.bugs && rnd(S) < clamp((t.dif - sk) / 160, 0, .18);
    if (found || fp) {
      t.round++; tlog(S, t, who, found ? `encontrou ${t.bugs} falha(s) e devolveu` : 'apontou um falso problema e devolveu'); if (found) { t.bugs = 0; } t.st = 1; t.left[1] = Math.max(1, t.u[1] * .35); t.left[2] = Math.max(.5, t.u[2] * .6); t.left[3] = t.u[3]; S.stat.rework = (S.stat.rework || 0) + 1;
      if (t.round > t.cfg.rounds) { t.wait = 'rodadas'; note(S, 'alerta', `${t.t}: limite de rodadas atingido. Decida como seguir.`, 'trabalho'); } return;
    }
    tlog(S, t, who, s === 'testar' ? 'testes aprovados' : 'revisão aprovada');
  }
  if (t.st < 3) { t.st++; return; }
  if (t.cfg.approve) { t.wait = 'aprovar'; note(S, 'info', `${t.t} aguarda sua aprovação.`, 'trabalho'); } else finish(S, t);
}
function finish(S, t) {
  if(t.end)return;
  t.end = 1; S.stat.taskCost = (S.stat.taskCost || 0) + t.spent + t.spentH;
  if (t.kind === 'job') {
    const late = t.due && S.hour > t.due ? .8 : 1, k = t.bugs ? .55 : 1, v = Math.round(t.pay * late * k); post(S, 'encomendas', v); emit('pay', v);
    if (t.bugs) { S.stat.jobsBad++; S.rep.trust = clamp(S.rep.trust - 1.6 - (t.priv ? 1.5 : 0), 0, 100); note(S, 'ruim', `${t.t}: o cliente encontrou falhas e pagou parte (US$ ${v}).`, 'trabalho'); }
    else { recordDelivered(S); S.stat.jobsOk++; S.rep.trust = clamp(S.rep.trust + .5 * (late === 1 ? 1 : 0) + (t.soc ? .4 : 0), 0, 100); note(S, 'bom', `${t.t} entregue${late < 1 ? ' com atraso' : ''}: US$ ${v}.`, 'trabalho'); }
  } else emit('taskdone', { S, t });
}

/** Por que uma etapa está parada? (para a interface) */
export function stallReason(S, t) { const s = ST[t.st], W = t.cfg.who[s]; const ag = S.agents.some(a => canAgent(a, t)), pp = S.staff.some(p => p.dept === 'projetos' && !p.off && p.energy > 12); if (W === 'agente' && !ag) return `Nenhum agente sabe executar esta etapa: ative um .`; if (W === 'humano' && !pp) return 'Nenhuma pessoa disponível em Projetos (cansaço, folga ou greve).'; if (!ag && !pp) return `Sem agente capaz () e sem pessoa disponível em Projetos.`; return 'Aguardando alguém terminar outra tarefa.'; }

