import {civicDemand,civicProductRisk,civicIncident} from './civic.js';
// Produtos, usuários, filas de inferência, contratos corporativos, API própria, aluguel de GPUs e concorrentes.
import {recordUserFlow,registeredUsers,evolveUserPlans} from './hud-metrics.js';
import { PRODUCTS, RIVALS, CLIENTS } from '../data/market.js';
import { REGIONS } from '../data/regions.js';
import { MODEL, VENDORS, LIC } from '../data/models.js';
import { rnd, rr, pick, uid, post, can, no, yes, note, emit, idx, has, now, day, clamp, sum, sig, inflation, frontier, growth, trendOn } from './core.js';
import { getModel, hosting, units, usable, gpuLot, cloudPrice } from './compute.js';
import { useApi, deptPower, makeTask } from './work.js';
import { productProtection } from './security.js';
import { layout } from './infra.js';
import { marketRefError, modelRetired } from './model-lifecycle.js';

export const QUOTA_WINDOWS = Object.freeze({ h5:5,dia:24,semana:168,mes:730 });
export const quotaHours = p => QUOTA_WINDOWS[p.period] || 730;
export function quotaEntries(p) {
  const entries=[{key:'principal',hours:quotaHours(p),cap:Math.max(0,p.quota||0)}];
  if(p.limit5>0)entries.push({key:'h5',hours:5,cap:p.limit5});
  if(p.limitWeek>0)entries.push({key:'semana',hours:168,cap:p.limitWeek});
  return entries;
}
export function planQuotaStatus(S,p) {
  return quotaEntries(p).map(x=>{const w=p.usage?.[x.key],id=Math.floor(S.hour/x.hours);return {...x,used:w?.id===id&&w.hours===x.hours?w.used:0,reset:x.hours-S.hour%x.hours};});
}
export function admitPlan(S,p,perUserDemand) {
  if(!p.on)return 0;
  const states=planQuotaStatus(S,p), admitted=Math.max(0,Math.min(perUserDemand,...states.map(x=>Math.max(0,x.cap-x.used))));
  p.usage||={};
  for(const x of states)p.usage[x.key]={id:Math.floor(S.hour/x.hours),hours:x.hours,used:x.used+admitted};
  return admitted;
}
export function setPlanPolicy(S,id,k,change) {
  const p=S.products.find(v=>v.id===id)?.plans?.[k];if(!p)return no('Plano inválido.');
  if(change.period!==undefined&&!Object.hasOwn(QUOTA_WINDOWS,change.period))return no('Janela inválida.');
  for(const key of ['price','quota','limit5','limitWeek'])if(change[key]!==undefined&&(!Number.isFinite(change[key])||change[key]<0))return no('Valor inválido.');
  if(k==='free'&&change.price!==undefined&&change.price!==0)return no('O plano gratuito não tem mensalidade.');
  Object.assign(p,change);return yes('Política de uso atualizada.');
}
export const defaultPlans = P => ({ free: { on: true, price: 0, quota: Math.round(P.tok * .25 * 1000) / 1000 }, basic: { on: true, price: Math.round(P.ref * .6), quota: P.tok }, pro: { on: true, price: Math.round(P.ref * 2.2), quota: +(P.tok * 4).toFixed(3) } });
export const acceptsProductModel=(P,m)=>!!m&&(!P.mod||m.s[P.mod]>0)&&(!m.m.mediaPurpose||P.mediaPurpose?.includes(m.m.mediaPurpose)||(P.trend==='midia'&&P.mod==='vid'&&m.m.mediaPurpose==='video'))&&(!P.mediaPurpose||P.mediaPurpose.includes(m.own?m.m.sp?.purpose:m.m.mediaPurpose));
export function createProduct(S, kind, ref, name) {
  const P = PRODUCTS[kind]; if (!P) return no('Produto inválido.'); if (P.need && !has(S, P.need)) return no('Requer pesquisa antes.');
  if (P.kind !== 'gpu') { const m = getModel(S, ref); if (!m) return no('Escolha um modelo.');const retired=marketRefError(S,ref,{local:true});if(retired)return no(retired); if (!m.own && !LIC[m.lic].com) return no('A licença deste modelo proíbe uso comercial.'); if (P.own && !m.own && !m.p) return no('Sua API só pode servir modelos hospedados por você.'); if (!acceptsProductModel(P,m)) return no('Este modelo não tem a modalidade ou finalidade exigida.'); }
  const p = { id: uid(S, 'pr'), kind, n: (name || P.n).slice(0, 26), ref, state: 'obra', users: { free: 0, basic: 0, pro: 0 }, ent: 0, plans: defaultPlans(P), apiPrice: { in: 1, out: 4 }, gpuPrice: 2.5, support: 1, rag: false, queue: 0, lat: 0, served: 1, sat: 70, churn: 0, mk: 0, hist: [], rev: 0, cost: 0, launched: 0, viral: 0, inc: 0 };
  S.products.push(p); S.tasks.push(makeTask(S, { kind: 'product', t: `Construir ${p.n}`, k: kind === 'tutor' ? 'edu' : 'sof', dom: Object.keys(P.dom)[0] || 'cod', dif: 30 + P.units * .25, u: [Math.ceil(P.units * .1), Math.ceil(P.units * .6), Math.ceil(P.units * .2), Math.ceil(P.units * .1)], ref: p.id }));
  return yes(`Projeto iniciado: ${p.n}. A equipe precisa construí-lo.`, { product: p });
}
export function onTaskDone({ S, t }) {
  if (t.kind !== 'product') return; const p = S.products.find(x => x.id === t.ref); if (!p) return;
  const initial = Math.round(150 + S.rep.trust * 8 + S.stat.users * .03);
  if(!['api','gpu'].includes(PRODUCTS[p.kind]?.kind))recordUserFlow(S,initial,0);
  p.state = 'ativo'; p.launched = S.hour; p.qual = t.bugs ? .85 : 1; p.users.free = initial;
  note(S, 'bom', `${p.n} foi lançado${t.bugs ? ' com defeitos conhecidos' : ''}!`, 'produtos'); emit('launch', p); emit('sfx', 'launch');
}
export function setProduct(S, id, o) { const p = S.products.find(x => x.id === id); if (!p) return no('Produto inexistente.'); if (o.ref !== undefined && o.ref) { const m = getModel(S, o.ref); if (!m) return no('Modelo inválido.');const retired=marketRefError(S,o.ref,{local:true});if(retired)return no(retired); const P = PRODUCTS[p.kind]; if (!acceptsProductModel(P,m)) return no('Modelo sem a modalidade ou finalidade exigida.'); } if (o.support !== undefined && !Object.hasOwn(SUPPORT_LEVELS, o.support)) return no('Nível de suporte inválido.'); if (o.rag && !has(S, 'rag')) return no('Pesquise RAG.'); Object.assign(p, o); return yes('Produto atualizado.'); }
export function closeProduct(S, id) { const p = S.products.find(x => x.id === id); if (!p) return no('Produto inexistente.'); const u = totalUsers(p); recordUserFlow(S,0,registeredUsers(p)); S.products = S.products.filter(x => x !== p); if (u > 500) { S.rep.trust = clamp(S.rep.trust - 2, 0, 100); } return yes('Produto descontinuado.'); }
export const totalUsers = p => p.users.free + p.users.basic + p.users.pro;
export function fame(S){
  const u=currentUsers(S),jobs=(S.stat.jobsOk||0)+(S.stat.jobsBad||0),pub=S.models.filter(m=>m.published),dl=sum(pub,m=>m.dl||0),campaign=sum(S.products,p=>p.mk||0);
  const factors={users:Math.min(55,Math.log10(1+u/100)*11),tasks:Math.min(15,Math.log10(1+jobs)*5),models:Math.min(15,pub.length*3+Math.log10(1+dl/100)*2),research:Math.min(5,(S.research.pubs||0)*1.25),marketing:Math.min(10,campaign*1.1)};
  return {score:clamp(sum(Object.values(factors),x=>x),0,100),factors};
}
export const currentUsers = S => sum(S.products.filter(p=>p.state==='ativo'),p=>['gpu','api'].includes(PRODUCTS[p.kind]?.kind)?p.ent:totalUsers(p));
export const SUPPORT_LEVELS = Object.freeze({ '0.5': { name: 'mínimo', cost: .02 }, '1': { name: 'padrão', cost: .06 }, '1.5': { name: 'premium', cost: .18 } });
export const supportMonthlyCost = (p, level = p.support) => totalUsers(p) * (SUPPORT_LEVELS[level] || SUPPORT_LEVELS[1]).cost;


/** Qualidade percebida (0-100) de um modelo numa tarefa de produto */
export function fitScore(S, P, m, p) { let w = 0, s = 0; for (const k in P.dom) { w += P.dom[k]; s += (m.s[k] || 0) * P.dom[k]; } let q = w ? s / w : 50; if (p?.rag && P.rag) q += 6; if (p?.rag && !P.rag) q += 2; if (m.m?.stale) q -= m.m.stale * 6; return q * (p?.qual ?? 1); }

/** Uma hora de operação: demanda de tokens, capacidade, filas e latência */
export function tickProducts(S) {
  const H = hosting(S); for (const k in H) H[k].used = H[k].used || 0;
  for (const p of S.products) {
    if (p.state !== 'ativo') continue; const P = PRODUCTS[p.kind]; if (P.kind === 'gpu' || P.kind === 'api') continue;
    const m = getModel(S, p.ref);
    const h = S.hour % 24, wave = (.55 + .9 * Math.max(0, Math.sin((h - 7) / 16 * Math.PI))) * (1 + p.viral * 2.5);
    const out = ['free','basic','pro'].reduce((v,k)=>{const plan=p.plans[k],want=plan.quota/quotaHours(plan)*wave*(k==='pro'?.55:1);return v+p.users[k]*admitPlan(S,plan,want);},0)+p.ent*P.tok*30/730*wave, inn = out * P.ratio * (m?.m?.reason ? 1.6 : 1), want = out + p.queue;
    let f = 0, cost = 0;
    if (m && !m.own && m.m.pin&&!modelRetired(S,m.m.id)) { const b = S.apis[m.m.v]?.all || 0; f = useApi(S, m.m.id, inn * want / Math.max(out, 1e-9), want); cost = (S.apis[m.m.v]?.all || 0) - b; }
    else if (m) { const c = H[p.ref]; if (c?.cap) { const need = want + inn / 8 * (has(S, 'cache') ? .7 : 1) * want / Math.max(out, 1e-9); f = clamp((c.cap - c.used) / need, 0, 1); c.used += need * f; S.stat.tokOut += want * f; S.stat.tokIn += inn * f; } }
    const served = want * f; p.queue = Math.min(out * 6, want - served); p.served = out > 1e-9 ? clamp(served / want, 0, 1) : 1;
    const base = m ? (m.own || !m.m.tps || modelRetired(S,m.m.id) ? Math.max(.3, 400 / Math.max(10, H[p.ref]?.single || 10)) : 400 / m.m.tps) : 99; p.lat = base * (1 + (out > 0 ? p.queue / Math.max(out, 1e-9) : 0) * 1.5) * (p.served < .98 ? 1.6 : 1);
    p.cost += cost; p._h = (p._h || 0) + (p.served < .9 ? 1 : 0); p.tokH = out;
  }
}
/** Diariamente: adoção, migração entre planos, cancelamentos, receitas e satisfação */
export function dailyProducts(S) {
  const com = deptPower(S, 'comercial', 'neg'), sup = deptPower(S, 'suporte', 'neg') + S.agents.filter(a => a.role === 'suporte' && a.ok >= 0).length * .4, F = frontier(S), G = growth(S);
  let users = 0;
  for (const p of S.products) {
    if (p.state !== 'ativo') continue; const P = PRODUCTS[p.kind]; if (P.kind === 'gpu' || P.kind === 'api') { users += p.ent; continue; }
    const m = getModel(S, p.ref), q = m ? fitScore(S, P, m, p) : 0, lat = p.lat || 99, latPen = lat > P.tol ? clamp((lat - P.tol) / P.tol, 0, 2) : 0, down = 1 - p.served;
    const rivals = RIVALS.filter(r => r.foc.includes(p.kind)).map(r => ({ r, s: S.rivals.find(x => x.id === r.id) })), rq = rivals.length ? Math.max(...rivals.map(x => F * x.r.q * (.94 + x.s.ver * .02))) : F * .9;
    const price = p.plans.basic.on ? p.plans.basic.price : p.plans.pro.price / 3, val = (q - rq) / 6 + (P.ref * inflation(S) / Math.max(1, price) - 1) * 1.1 + (S.rep.trust - 50) / 25 - latPen * 2.2 - down * 6 + (p.rag && P.rag ? .5 : 0) + (p.mk || 0) * .15;
    const share = clamp(sig(val) * .35, .003, .6), trend = 1 + trendOn(S, P.trend) * .9, size = P.size * G * trend * idx(S, 'demanda') * S.diff.demand * (1 + (has(S, 'ecossistema') ? .25 : 0)) * (REGIONS[S.company.region].link * idx(S, 'rede', S.company.region) * .5 + .7) * (S.stat.hype || 1);
    const tgt = size * share * civicDemand(S,p), cur = totalUsers(p), gap = tgt - cur, add = gap > 0 ? gap * (.03 + com * .006 + (p.viral ? .3 : 0) + (p.mk || 0) * .01) : 0;
    const sat = clamp(52 + (q - rq) * 1.5 + (P.ref * inflation(S) / Math.max(1, price) - 1) * 10 - latPen * 22 - down * 70 + Math.min(14, sup * 40 / Math.max(1, cur / 1000)) * p.support - (p.inc ? 15 : 0), 0, 100); p.sat += (sat - p.sat) * .15;
    const churn = clamp(.004 + (70 - p.sat) / 1600 + down * .1 + (gap < 0 ? -gap / Math.max(cur, 1) * .04 : 0), .001, .25); p.churn = churn;
    const conv = clamp(.006 + (p.sat - 50) / 4000, .001, .02) * (p.plans.basic.on ? 1 : .4), up = clamp(.003 + (p.sat - 55) / 6000, 0, .012);
    const flow=evolveUserPlans(p.users,p.plans,add,churn,conv,up);recordUserFlow(S,flow.gained,flow.lost);
    const U=p.users;Object.assign(U,flow.next);
    const rev = (U.basic * p.plans.basic.price + U.pro * p.plans.pro.price) / 30; post(S, 'assinaturas', rev); p.rev += rev; post(S, 'suporte', -supportMonthlyCost(p) / 30);
    if (p.viral) p.viral = Math.max(0, p.viral - .06);
    if (p._h > 10 && totalUsers(p) > 500) { note(S, 'alerta', `${p.n}: fila longa, ${Math.round((1 - p.served) * 100)}% dos pedidos sem resposta.`, 'produtos'); S.rep.trust = clamp(S.rep.trust - .3, 0, 100); } p._h = 0;
    if (p.inc) p.inc--; if (m && rnd(S) < incidentRisk(S, P, m, p)) incident(S, p, P, m);
    p.hist.push([day(S), totalUsers(p), Math.round(rev), Math.round(p.sat)]); if (p.hist.length > 365) p.hist.shift(); users += totalUsers(p);
  }
  S.stat.users = currentUsers(S); for (const p of S.products) p.cost = 0;
}
function incidentRisk(S, P, m, p) { const u = totalUsers(p); if (u < 300) return 0; const seg = m.s.seg || 50, fac = m.s.fac || 50, aud = deptPower(S, 'qualidade', 'seg'); return clamp(((60 - seg) / 900 + (55 - fac) / 1400 + (P.priv ? .002 : 0) + (m.own && m.m.evalOk !== m.m.ver ? .004 : 0)) * Math.log10(u) / 3 * S.diff.risk * (1 - Math.min(.6, aud * .1)) * (has(S, 'redteam') ? .7 : 1) * productProtection(S) * civicProductRisk(S,p), 0, .05); }
function incident(S, p, P, m) {
  const kind = (m.s.seg || 50) < (m.s.fac || 50) ? 'seg' : 'fac', txt = kind === 'seg' ? `${p.n} ajudou num pedido que deveria recusar. Usuários e jornalistas reagiram.` : `${p.n} inventou informações num caso de grande repercussão.`;
  p.inc = 7; S.stat.incidents++; S.rep.trust = clamp(S.rep.trust - 3.5, 0, 100); S.society[S.company.region].groups.reguladores.tmp -= 6;
  S.decisions.push({ id: uid(S, 'dc'), t: 'Incidente com produto', x: txt, opts: [['transparencia', 'Publicar análise do incidente e correção'], ['pausar', 'Tirar o produto do ar por 3 dias para corrigir'], ['silencio', 'Não comentar']], ctx: { p: p.id, kind } });
  civicIncident(S,PRODUCTS[p.kind].priv?'privacidade':'slop','Clientes questionam confiabilidade de '+p.n,txt);
  note(S, 'ruim', txt, 'produtos'); emit('sfx', 'alarm');
}
export function makeViral(S) { const ps = S.products.filter(p => p.state === 'ativo' && PRODUCTS[p.kind].size); if (!ps.length) return null; const p = pick(S, ps); p.viral = 1; const newcomers=Math.round(PRODUCTS[p.kind].size * growth(S) * .05);recordUserFlow(S,newcomers,0);p.users.free += newcomers; note(S, 'alerta', `${p.n} viralizou! Prepare capacidade de inferência.`, 'produtos'); emit('sfx', 'viral'); return p; }

// ---------- contratos corporativos (SLA)
export function dailyDeals(S) {
  if (has(S, 'corporativo') && rnd(S) < .08 + deptPower(S, 'comercial', 'neg') * .04 && S.dealOffers.length < 4) {
    const ps = S.products.filter(p => p.state === 'ativo' && PRODUCTS[p.kind].size); if (ps.length) { const p = pick(S, ps), P = PRODUCTS[p.kind], seats = Math.round(rr(S, 50, 800) * (1 + S.rep.trust / 80));
      S.dealOffers.push({ id: uid(S, 'dl'), cli: pick(S, CLIENTS), prod: p.id, seats, price: Math.round(P.ref * rr(S, 1.1, 1.9) * inflation(S)), sla: rr(S, 0, 1) < .5 ? .99 : .995, lat: +(P.tol * .8).toFixed(1), months: pick(S, [6, 12, 24]), priv: P.priv || rnd(S) < .4, guard: rnd(S) < .35, exp: S.hour + 15 * 24 }); } }
  S.dealOffers = S.dealOffers.filter(d => d.exp > S.hour);
  for (const d of S.deals) {
    const p = S.products.find(x => x.id === d.prod); if (!p) { d.end = 1; continue; } const ok = p.served >= d.sla - .005 && p.lat <= d.lat * 1.5;
    post(S, 'contratos', d.seats * d.price / 30 * (ok ? 1 : .6)); if (!ok) { d.miss = (d.miss || 0) + 1; if (d.miss % 5 === 1) note(S, 'alerta', `Contrato com ${d.cli}: SLA descumprido. Desconto aplicado.`, 'produtos'); }
    if (S.hour >= d.until) { d.end = 1; if ((d.miss || 0) < 10) { S.rep.trust = clamp(S.rep.trust + 1, 0, 100); note(S, 'bom', `Contrato com ${d.cli} concluído. Cliente satisfeito.`, 'produtos'); } }
  }
  S.deals = S.deals.filter(d => !d.end); for (const p of S.products) {const ent=sum(S.deals.filter(d => d.prod === p.id), d => d.seats);if(p.state!=='obra'&&['api','gpu'].includes(PRODUCTS[p.kind]?.kind)){const delta=ent-(p.ent||0);recordUserFlow(S,Math.max(0,delta),Math.max(0,-delta));}p.ent=ent;}
}
export function signDeal(S, id) {
  const i = S.dealOffers.findIndex(d => d.id === id); if (i < 0) return no('Proposta expirou.'); const d = S.dealOffers[i];
  if (d.guard && !S.sites.some(s => layout(S, s).guard)) return no('O cliente exige segurança física em uma das instalações.');
  const p = S.products.find(x => x.id === d.prod), m = p && getModel(S, p.ref); if (d.priv && m && !m.own && !(S.subs.some(s => s.v === m.m.v && (s.plan === 'business' || s.plan === 'enterprise')) || S.apis[m.m.v]?.tier !== 't1')) return no('O cliente exige privacidade: use modelo próprio ou API de nível Crescimento ou superior.');
  S.dealOffers.splice(i, 1); d.until = S.hour + d.months * 730; S.deals.push(d); return yes(`Contrato assinado com ${d.cli}.`);
}

// ---------- API vendida e aluguel de capacidade
export function tickSales(S) {
  const H = hosting(S);
  for (const p of S.products) {
    if (p.state !== 'ativo') continue; const P = PRODUCTS[p.kind];
    if (P.kind === 'api') {
      const m = getModel(S, p.ref), c = H[p.ref]; if (!m || !c?.cap) { p.served = 0; continue; }
      const q = fitScore(S, P, m), ref = 1.6 * idx(S, 'apiPrice') * Math.pow(.75, Math.max(0, (now(S) - Date.parse('2024-01-01')) / 31536e6)), price = p.apiPrice.out,
        dem = 6 * growth(S) * Math.exp((q - frontier(S) * .85) / 9) * Math.pow(ref * 4 / Math.max(.05, price), 1.3) * (S.rep.trust / 50) * (has(S, 'ecossistema') ? 1.4 : 1) * (1 + S.stat.devs / 2000);
      const want = dem * (.6 + .8 * Math.max(0, Math.sin(((S.hour % 24) - 6) / 16 * Math.PI))), free = Math.max(0, c.cap - (c.used || 0)), got = Math.min(want, free); c.used = (c.used || 0) + got;
      post(S, 'api', got * p.apiPrice.out + got * 3 * p.apiPrice.in); p.served = want ? got / want : 1; p.tokH = got; p.rev += got * (p.apiPrice.out + 3 * p.apiPrice.in);
    }
    if (P.kind === 'gpu') {
      let gh = 0; for (const u of units(S)) if (u.role === 'aluguel' && usable(u) && !u.gpu) gh += gpuLot(S, u).n * (u.thr ?? 1);
      const mk = cloudPrice(S, 'h80') * .8, occ = clamp(sig((mk - p.gpuPrice) / (mk * .25)) * (.6 + growth(S) * .4) * Math.min(1.3, idx(S, 'chips')), 0, .97); S.stat.gpuOcc = occ;
      const v = gh * occ * p.gpuPrice; post(S, 'capacidade', v); p.rev += v; p.served = occ; p.tokH = gh * occ;
    }
  }
}
export function setApiPrice(S, id, inp, out) { const p = S.products.find(x => x.id === id); if (!p) return no('Produto inexistente.'); p.apiPrice = { in: clamp(+inp, .01, 100), out: clamp(+out, .02, 400) }; return yes('Preço da API atualizado.'); }

// ---------- concorrentes
export function dailyRivals(S) {
  for (const r of S.rivals) { const R = RIVALS.find(x => x.id === r.id);
    if (rnd(S) < .006 * (R.st === 'Pesquisa de fronteira' ? 1.6 : 1)) { r.ver++; r.mom = 1.3; note(S, 'info', `${R.n} lançou uma nova versão (${R.st.toLowerCase()}).`, 'mercado'); }
    if (rnd(S) < .0025) { r.trust = clamp(r.trust - 8, 10, 95); note(S, 'info', `${R.n} enfrenta críticas após um incidente.`, 'mercado'); }
    r.mom += (1 - r.mom) * .03; }
}
export const rivalTable = S => RIVALS.map(R => { const r = S.rivals.find(x => x.id === R.id); return { ...R, ver: r.ver, trust: r.trust, qual: frontier(S) * R.q * (.94 + r.ver * .02) }; });

