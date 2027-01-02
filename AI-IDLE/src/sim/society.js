import {calendarDay,eventAge} from './calendar.js';
import {civicNews} from './civic.js';
import { HISTORY_END } from '../data/market-expansion.js';
// Acontecimentos, sociedade, protestos, decisões éticas, programas e impacto por região.
import { TIMELINE, PROCEDURAL } from '../data/timeline.js';
import { REGIONS, ROTAS } from '../data/regions.js';
import { VENDORS } from '../data/models.js';
import { PRODUCTS } from '../data/market.js';
import { rnd, rr, pick, uid, post, can, no, yes, note, emit, has, now, day, clamp, sum, inflation, envelope } from './core.js';
import { layout } from './infra.js';
import { pesoSocial, fonteDe } from './agua.js';
import { abrirDilema, resolver } from './geo.js';
import { fenomenosDoDia, danos, nomeRegiao } from './clima.js';
import { makeViral, totalUsers } from './market.js';
import { deptPower } from './work.js';

export const GROUP_INFO = {
  comunidade: { n: 'Comunidade local', d: 'Vizinhos das instalações: água, ruído, empregos, conta de luz.' },
  trabalhadores: { n: 'Trabalhadores', d: 'Preocupados com automação, salários e condições de trabalho.' },
  artistas: { n: 'Artistas e criadores', d: 'Cobram consentimento e remuneração pelo uso de obras.' },
  ambientalistas: { n: 'Ambientalistas', d: 'Observam energia, emissões e consumo de água.' },
  pesquisadores: { n: 'Pesquisadores', d: 'Valorizam transparência, publicações e pesos abertos.' },
  reguladores: { n: 'Órgãos reguladores', d: 'Exigem documentação, segurança e cumprimento das regras.' },
};
const KINDS = { fato: 'Fato histórico', anuncio: 'Anúncio', lancamento: 'Lançamento', projecao: 'Projeção', rumor: 'Rumor', ficcao: 'Cenário', clima: 'Tempo simulado' };
export const kindName = k => KINDS[k] || k;

function fire(S, e, extra = {}) {
  const ev = { id: e.id + (extra.sfx || ''), t: extra.t || e.t, kind: e.kind || 'ficcao', d0: day(S),cal0:calendarDay(S), dur: e.dur || 60, ramp: e.ramp || 1, fx: e.fx, reg: e.reg, trend: e.trend, mor: e.mor, clima: e.clima, tempo: e.tempo, region: extra.region ??= e.region, int: extra.int ?? 1, apiDown: e.apiDown, vendor: extra.vendor, cf: extra.cf };
  S.events.push(ev); S.fired[ev.id] = S.hour;
  const n = { h: S.hour, id: ev.id, t: ev.t, kind: ev.kind, f: e.f || e.c, c: e.c, areas: e.areas || [], src: e.src, chk: e.chk, dur: ev.dur, int: ev.int, date: e.date, human: e.human, fx: e.fx, region: extra.region, reg: e.reg, mor: e.mor, cf: extra.cf, ethics:e.ethics, social:e.soc?Object.fromEntries(Object.entries(e.soc).map(([k,v])=>[k,v*(extra.region?1:.6)])):null };
  S.news.unshift(n); if (S.news.length > 120) S.news.length = 120;
  if (e.soc) for (const r of Object.keys(REGIONS)) if (!extra.region || r === extra.region) for (const g in e.soc) S.society[r].groups[g].tmp += e.soc[g] * (extra.region ? 1 : .6);
  if (e.cheia) for (const r in S.society) if (!extra.region || r === extra.region) S.society[r].res = Math.min(100, (S.society[r].res ?? 75) + e.cheia);
  if (e.viral) makeViral(S); if (e.dil) abrirDilema(S, e.dil, { r: extra.region, rota: e.reg }); emit('clima', extra.region);
  if (e.legal && S.legal > .3) { const fine = Math.round(20000 * S.legal * inflation(S) * (1 + S.stat.users / 50000)); post(S, 'multas', -fine); note(S, 'ruim', `Acordo judicial por dados de treino sem autorização: US$ ${fine}.`, 'sociedade'); }
  if(e.ethics)civicNews(S,n,e.ethics);
  emit('news', n); note(S, e.human || e.tempo ? 'alerta' : 'info', `${kindName(ev.kind)}: ${ev.t}`, 'noticias');
}
export function dailyEvents(S) {
  const t = now(S);
  if (S.mode === 'historico') for (const e of TIMELINE) if (!(e.id in S.fired) && e.at <= t) {
    if(e.expansion&&t>e.at+(e.dur||60)*864e5)S.fired[e.id]=S.hour;
    else fire(S,e);
  }
  for (const { f, reg } of fenomenosDoDia(S)) { const { onde, dano, ...e } = f; fire(S, { ...e, kind: 'clima', tempo: 1 }, { t: f.t.replace('{reg}', nomeRegiao(reg)), region: reg, sfx: '#' + S.hour }); danos(S, f, reg); }
  // acontecimentos procedurais: depois do fim da história ou fora da campanha
  const proc = S.mode !== 'historico' || t > Date.parse(HISTORY_END);
  if (proc && rnd(S) < (S.mode === 'historico' ? .05 : .065) * S.diff.risk) {
    const pool = PROCEDURAL.filter(p => !S.events.some(e => e.id.startsWith(p.id) && eventAge(S,e) < e.dur + 30)), W = sum(pool, p => p.w); let r = rnd(S) * W;
    for (const p of pool) { r -= p.w; if (r > 0) continue; let region, vendor;
      if (p.regional) { const regs = Object.keys(REGIONS); region = p.regional === 'stress' ? pick(S, regs.filter(k => REGIONS[k].stress > .3)) : p.regional === 'sua' ? pick(S, [...new Set(S.sites.map(s => s.region))]) : p.regional === 'temp' ? pick(S, regs.filter(k => REGIONS[k].temp > 12)) : pick(S, regs); }
      if (p.apiDown) vendor = pick(S, Object.keys(VENDORS).filter(v => S.apis[v]).concat(['openai', 'google']));
      fire(S, { ...p, kind: 'ficcao' }, { t: p.t.replace('{rota}', p.reg && ROTAS[p.reg] ? ROTAS[p.reg].n : '').replace('{reg}', region ? REGIONS[region].n : '').replace('provedor de API', vendor ? `${VENDORS[vendor].n} (simulado)` : 'provedor'), region, vendor, sfx: '#' + S.hour }); break; }
  }
  S.events = S.events.filter(e => eventAge(S,e) <= e.dur);
}
/** Sandbox: contrafactuais disparados pelo jogador (sempre marcados como fictícios) */
export const SCENARIOS = {
  energia: { t: 'Contrafactual: choque global de energia', fx: { energia: 1.8 }, dur: 120, ramp: 10 },
  chips: { t: 'Contrafactual: escassez severa de aceleradores', fx: { chips: 1.9 }, dur: 160, ramp: 10 },
  memoria: { t: 'Contrafactual: falta de memória HBM e DRAM', fx: { memoria: 2 }, dur: 160, ramp: 10 },
  bolha: { t: 'Contrafactual: estouro da bolha de IA', fx: { demanda: .55, juros: 1.4 }, dur: 240, ramp: 20 },
  aberto: { t: 'Contrafactual: modelo aberto de fronteira derruba preços', fx: { apiPrice: .5 }, dur: 200, ramp: 5 },
  rotas: { t: 'Contrafactual: duas rotas marítimas fechadas', fx: { frete: 1.9, energia: 1.2 }, reg: 'suez', dil: 'rota', dur: 150, ramp: 8 },
  cabos: { t: 'Contrafactual: cabos submarinos rompidos', fx: { rede: .55 }, dur: 40, ramp: 1 },
  moratoria: { t: 'Contrafactual: moratória global a grandes datacenters', fx: { obra: 1.3 }, mor: 'hiper', dur: 200, ramp: 1 },
  elnino: { t: 'Contrafactual: El Niño muito forte', fx: { oni: 2.6 }, dur: 330, ramp: 60 },
  lanina: { t: 'Contrafactual: La Niña forte', fx: { oni: -2.2 }, dur: 330, ramp: 60 },
  seca: { t: 'Contrafactual: seca continental', clima: 'seca', dil: 'seca', fx: { agua: 2.3 }, soc: { comunidade: -12, ambientalistas: -10 }, dur: 120, ramp: 10 },
  boom: { t: 'Contrafactual: adoção explosiva de agentes', fx: { demanda: 1.6 }, trend: 'agentes', dur: 180, ramp: 15 },
};
export function scenario(S, k) { if (S.mode !== 'sandbox') return no('Somente no sandbox.'); const e = SCENARIOS[k]; fire(S, { ...e, id: 'cf_' + k, kind: 'ficcao', c: 'Exploração hipotética do sandbox. Não é previsão nem fato histórico.' }, { sfx: '#' + S.hour, cf: 1 }); return yes('Cenário disparado.'); }

// ---------- impacto e opinião
export function regionImpact(S, r) {
  const st = S.sites.filter(s => s.region === r && !s.building), R = REGIONS[r], soc = S.society[r];
  const mw = sum(st, s => s.live.it) / 1000, water = sum(st, s => s.live.yC), aguaSoc = pesoSocial(S, r), wd = sum(st, s => s.live.yW), co2 = sum(st, s => s.live.yG), jobs = S.staff.length && r === S.company.region ? S.staff.length : 0;
  const auto = sum(S.products.filter(p => PRODUCTS[p.kind].job), p => totalUsers(p) + p.ent) / 1e4, art = sum(S.products.filter(p => PRODUCTS[p.kind].art), p => totalUsers(p)) / 2e4;
  return { mw, water, aguaSoc, wd, co2, jobs, auto, art, stress: R.stress, heat: sum(st, s => s.live.rec) };
}
/** Peso de um impacto na opinião: sente-se cada vez que ele se multiplica, não a cada unidade */
const peso = x => Math.log10(1 + Math.max(0, x));
export function dailySociety(S) {
  const comp = S.programs;
  for (const r in S.society) {
    const soc = S.society[r], I = regionImpact(S, r), R = REGIONS[r], G = soc.groups, here = S.sites.some(s => s.region === r), home = r === S.company.region;
    const d = {
      comunidade: (here ? -1.25 * (R.stress + (soc.res < 30 ? .5 : 0)) * peso(I.aguaSoc / 3) - .6 * peso(I.mw * 2) - (soc.protests.length ? .2 : 0) + I.jobs * .03 + soc.water * .5 + soc.comp * .02 + I.heat * .002 : 0),
      trabalhadores: (home ? -I.auto * 1.2 + comp.requal * .4 + (S.strike ? -1.5 : 0) + (S.staff.length > 5 ? .1 : 0) : -I.auto * .2),
      artistas: -I.art * 1.2 - (S.legal || 0) * .4 + comp.criadores * .5,
      ambientalistas: (here ? -1.1 * peso(I.co2 / 600) - .8 * R.stress * peso(I.aguaSoc / 3) + (S.rep.green - 50) * .015 : (S.rep.green - 50) * .006),
      pesquisadores: (S.rep.transp - 50) * .015 + S.research.pubs * .02,
      reguladores: (S.rep.transp - 50) * .012 - S.stat.incidents * .002 + comp.relatorio * .3 - (R.reg ? .1 : 0),
    };
    const rel = home ? deptPower(S, 'gestao', 'neg') * .05 + S.staff.filter(p => p.role === 'relacoes').length * .15 : 0;
    for (const g in G) { const x = G[g], base = R.accept; x.why = whyOf(g, I, S, soc); x.v = clamp(x.v + d[g] * .25 + x.tmp * .2 + (base - x.v) * .01 + (rel > 0 ? rel : 0), 0, 100); x.tmp *= .8; }
    // protestos
    if (here) for (const g of ['comunidade', 'ambientalistas', 'trabalhadores', 'artistas']) {
      const x = G[g], on = soc.protests.find(p => p.g === g);
      if (!on && x.v < 30 && rnd(S) < .07 * S.diff.risk) { const p = { id: uid(S, 'pt'), g, start: S.hour, size: Math.round((32 - x.v) * 8 + 20), cause: causeOf(g, I), site: S.sites.find(s => s.region === r)?.id, talks: 0 }; soc.protests.push(p); note(S, 'alerta', `Mobilização em ${R.n}: ${GROUP_INFO[g].n.toLowerCase()} protestam (${p.cause}).`, 'sociedade'); emit('protest', p); emit('sfx', 'crowd'); }
      if (on) { on.size = Math.round(on.size * .96 + (32 - x.v) * 2); if (x.v > 42 || on.size < 10) { soc.protests = soc.protests.filter(p => p !== on); note(S, 'bom', `Protesto em ${R.n} encerrado: as demandas foram consideradas.`, 'sociedade'); } }
    }
    if (day(S) % 7 === 0) { soc.hist.push([day(S), ...Object.values(G).map(x => Math.round(x.v))]); if (soc.hist.length > 120) soc.hist.shift(); }
  }
  // reputação ambiental derivada de números reais da simulação
  const kwh = sum(S.sites, s => s.live.yE), co2 = sum(S.sites, s => s.live.yG), int = kwh > 50 ? co2 / kwh : 0, wat = Math.min(14, sum(S.sites, s => s.live.yC * fonteDe(s).soc * REGIONS[s.region].stress));
  const tgt = clamp(78 - int * .09 - wat * 1.5 + (S.stat.pueDay ? (1.6 - S.stat.pueDay) * 35 : 5) + S.programs.water * 2, 5, 98); S.rep.green += (tgt - S.rep.green) * .04;
  S.rep.trust = clamp(S.rep.trust + (S.rep.transp - 50) * .002, 0, 100);
  for (const k of Object.keys(S.programs)) if (k !== 'water' && S.programs[k] > 0) post(S, 'social', -S.programs[k] * 120 * inflation(S));
}
const whyOf = (g, I, S, soc) => ({ comunidade: [I.water > .05 && `consome ${I.water.toFixed(1)} m³/dia de água`, I.mw > .1 && `${(I.mw * 1000).toFixed(0)} kW de demanda`, I.jobs && `${I.jobs} empregos locais`, soc.water && 'investimentos hídricos'], trabalhadores: [I.auto > .1 && 'produtos de automação em escala', S.programs.requal && 'programa de requalificação'], artistas: [I.art > .1 && 'mídia gerada em escala', S.legal > 0 && 'dados sem autorização', S.programs.criadores && 'fundo para criadores'], ambientalistas: [I.co2 > 50 && `${I.co2.toFixed(0)} kg de CO₂ por dia`, `reputação ambiental ${Math.round(S.rep.green)}`], pesquisadores: [`transparência ${Math.round(S.rep.transp)}`, S.research.pubs && `${S.research.pubs} publicações`], reguladores: [S.stat.incidents && `${S.stat.incidents} incidentes`, S.programs.relatorio && 'relatórios de transparência'] }[g] || []).filter(Boolean);
const causeOf = (g, I) => ({ comunidade: I.water > .1 ? 'consumo de água' : 'impacto na rede elétrica', ambientalistas: I.co2 > 50 ? 'emissões' : 'uso de água e energia', trabalhadores: 'automação e empregos', artistas: 'obras usadas sem consentimento' }[g]);

/** Respostas a protestos: diálogo só resolve quando acompanhado de mudanças materiais */
export const RESPONSES = {
  dialogo: { n: 'Audiência pública e diálogo', cost: 2000, d: 'Ouve as demandas. Sem ação concreta, o efeito é curto.' },
  agua: { n: 'Investir em eficiência hídrica', cost: 60000, d: 'Reduz captação e consumo locais: efeito duradouro.' },
  compensar: { n: 'Compensar impactos comprovados', cost: 30000, d: 'Fundo local auditado para impactos medidos.' },
  requal: { n: 'Programa de requalificação', cost: 25000, d: 'Formação e transição para trabalhadores afetados.' },
  licencas: { n: 'Rever licenças e remunerar criadores', cost: 40000, d: 'Retira dados sem autorização e cria fundo de remuneração.' },
  publicidade: { n: 'Campanha publicitária', cost: 15000, d: 'Imagem positiva sem mudar nada material.' },
  pausar: { n: 'Pausar a expansão local', cost: 0, d: 'Congela novas obras na região por 60 dias.' },
};
export function respond(S, r, k) {
  const soc = S.society[r], R = RESPONSES[k]; if (!soc || !R) return no('Inválido.'); const c = Math.round(R.cost * inflation(S) * (REGIONS[r].rent * .5 + .5)); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'social', -c); const G = soc.groups;
  if (k === 'dialogo') { for (const g in G) G[g].tmp += 3; soc.protests.forEach(p => p.talks++); }
  if (k === 'agua') { soc.water++; S.programs.water = (S.programs.water || 0) + 1; G.comunidade.tmp += 14; G.ambientalistas.tmp += 10; for (const st of S.sites.filter(s => s.region === r)) st.waterEff = (st.waterEff || 0) + 1; }
  if (k === 'compensar') { soc.comp += 30; G.comunidade.tmp += 12; }
  if (k === 'requal') { S.programs.requal++; G.trabalhadores.tmp += 15; }
  if (k === 'licencas') { S.programs.criadores++; S.legal = Math.max(0, (S.legal || 0) - .8); S.datasets = S.datasets.filter(d => d.risk < .5); G.artistas.tmp += 18; S.rep.transp += 3; }
  if (k === 'publicidade') { for (const g in G) G[g].tmp += 1; S.rep.trust = clamp(S.rep.trust + .5, 0, 100); if (soc.protests.length) note(S, 'info', 'A campanha não muda as causas do protesto. A imprensa comenta a dissonância.'); }
  if (k === 'pausar') { soc.pause = S.hour + 60 * 24; G.comunidade.tmp += 16; G.ambientalistas.tmp += 8; }
  return yes(`${R.n}: ação registrada.`);
}
export function program(S, k, on) { if (!(k in S.programs)) return no('Programa inválido.'); S.programs[k] = on ? 1 : 0; return yes(on ? 'Programa ativado.' : 'Programa encerrado.'); }

/** Decisões pendentes (dilemas) */
export function decide(S, id, opt) {
  const i = S.decisions.findIndex(d => d.id === id); if (i < 0) return no('Decisão não encontrada.'); if (S.decisions[i].dil) return resolver(S, S.decisions[i], opt); const d = S.decisions.splice(i, 1)[0], p = S.products.find(x => x.id === d.ctx?.p);
  if (opt === 'transparencia') { S.rep.transp = clamp(S.rep.transp + 6, 0, 100); S.rep.trust = clamp(S.rep.trust + 2, 0, 100); S.society[S.company.region].groups.reguladores.tmp += 8; }
  if (opt === 'pausar' && p) { p.state = 'pausa'; p.resume = S.hour + 72; S.rep.trust = clamp(S.rep.trust + 3, 0, 100); }
  if (opt === 'silencio') { S.rep.transp = clamp(S.rep.transp - 6, 0, 100); if (rnd(S) < .4) { S.rep.trust = clamp(S.rep.trust - 5, 0, 100); note(S, 'ruim', 'Documentos internos vazaram: o silêncio piorou a crise.'); } }
  return yes('Decisão registrada.');
}
export function hourlySociety(S) { for (const p of S.products) if (p.state === 'pausa' && p.resume <= S.hour) { p.state = 'ativo'; p.inc = 0; note(S, 'bom', `${p.n} voltou ao ar com correções.`, 'produtos'); } }
