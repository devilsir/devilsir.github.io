// Geopolítica: proteções, situação das rotas, moratórias e dilemas abertos por acontecimentos.
import { REGIONS } from '../data/regions.js';
import { ROTAS, PROTECOES } from '../data/geo.js';
import { uid, post, can, no, yes, note, now, day, clamp, sum, idx, envelope, inflation } from './core.js';

export const protecao = (S, k) => !!S.protec?.[k];
/** Índice com as suas proteções aplicadas: só amortece altas, nunca piora quedas */
export function idxP(S, name, reg) {
  let v = idx(S, name, reg); if (v <= 1) return v;
  if (name === 'frete' && protecao(S, 'carga')) v = 1 + (v - 1) * .45; if ((name === 'chips' || name === 'memoria') && protecao(S, 'chips')) v = 1 + (v - 1) * .6; if (name === 'chips' && S.protec?.lic > S.hour) v = 1 + (v - 1) * .5; return v;
}
export const custoProtecao = (S, k) => Math.round(PROTECOES[k].dia * (1 + S.sites.length * .5 + S.assets / 4e6) * inflation(S) * S.diff.cost);
export function proteger(S, k) { if (!PROTECOES[k]) return no('Inválido.'); S.protec ||= {}; S.protec[k] = S.protec[k] ? 0 : 1; return yes(S.protec[k] ? `${PROTECOES[k].n}: contratado.` : `${PROTECOES[k].n}: encerrado.`); }
/** Aperto de cada passagem marítima, de 0 (livre) a 1 (quase parada) */
export function rotas(S) { const o = {}; for (const k in ROTAS) { let x = 0; for (const e of S.events) if (e.reg === k) x += envelope(S, e) * Math.max((e.fx?.frete || 1) - 1, ((e.fx?.energia || 1) - 1) * .6); o[k] = clamp(x * 1.5, 0, 1); } return o; }
/** Moratória ativa que atinge este porte nesta região */
export const moratoria = (S, reg, porte) => S.events.find(e => e.mor && (!e.region || e.region === reg) && envelope(S, e) > 0 && (e.mor === 'tudo' ? porte !== 'borda' : ['campus', 'hiper'].includes(porte)));
/** Exposição da empresa por região: quanto cada frente pesa hoje (0 a 100) */
export function exposicao(S, r) { const soc = S.society[r], f = v => clamp((v - 1) * 110, 0, 100); return { energia: f(idx(S, 'energia', r)), frete: f(idxP(S, 'frete', r)), chips: f(idxP(S, 'chips', r)), agua: clamp(110 - (soc.res ?? 75) * 1.5, 0, 100), social: clamp(100 - sum(Object.values(soc.groups), g => g.v) / 6 * 1.3, 0, 100) }; }

// ---------- dilemas: cada opção tem custo e consequência material
const tem = (S, r, dc) => S.sites.some(s => s.region === r && !s.building && (!dc || s.type === 'datacenter')), G = (S, r) => S.society[r].groups, aqui = (S, r) => S.sites.filter(s => s.region === r && !s.building), preco = (S, v) => Math.round(v * inflation(S) * S.diff.cost), paga = (S, cat, v) => post(S, cat, -preco(S, v)), conf = (S, v) => { S.rep.trust = clamp(S.rep.trust + v, 0, 100); };
export const DILEMAS = {
  seca: { t: 'Seca prolongada: {reg}', x: 'A companhia de água pede que grandes consumidores se pronunciem antes do racionamento.', quando: (S, r) => tem(S, r, 1), ops: [
    { k: 'cortar', n: 'Cortar 40% por 60 dias', d: 'As torres perdem força; a vizinhança percebe.', f: (S, r) => { for (const s of aqui(S, r)) (s.agua ||= {}).corte = S.hour + 1440; G(S, r).comunidade.tmp += 14; G(S, r).ambientalistas.tmp += 10; conf(S, 1.5); } },
    { k: 'rede', n: 'Consertar vazamentos', v: 45000, d: 'Financia reparos na rede pública: o manancial sobe para todos.', f: (S, r) => { S.society[r].res = Math.min(100, (S.society[r].res ?? 75) + 9); G(S, r).comunidade.tmp += 18; conf(S, 2); } },
    { k: 'nada', n: 'Seguir a outorga', d: 'Dentro da lei, mas a relação piora.', f: (S, r) => { G(S, r).comunidade.tmp -= 10; G(S, r).ambientalistas.tmp -= 7; } }] },
  rota: { t: 'Cargas presas: {rota}', x: 'Navios desviam, seguros sobem e seus pedidos podem atrasar.', quando: S => S.orders.length > 0 || S.sites.some(s => s.type === 'datacenter'), ops: [
    { k: 'aereo', n: 'Trazer por avião', v: 9000, d: 'Entregas em metade do tempo, com mais emissões.', f: S => { for (const o of S.orders) o.eta = Math.max(1, Math.round(o.eta * .5)); S.rep.green = clamp(S.rep.green - 2, 0, 100); } },
    { k: 'seguro', n: 'Contratar seguro de carga', d: 'Ativa a proteção contínua de rotas.', f: S => { (S.protec ||= {}).carga = 1; } }, { k: 'nada', n: 'Esperar', d: 'Sem custo agora.', f: () => {} }] },
  chips: { t: 'Novas regras para aceleradores', x: 'O acesso a chips de ponta passa a depender de licença e de origem comprovada (regra simulada).', quando: S => now(S) > 0, ops: [
    { k: 'licenca', n: 'Montar equipe de conformidade', v: 24000, d: 'Metade do aperto de chips por 240 dias.', f: S => { (S.protec ||= {}).lic = S.hour + 5760; S.rep.transp = clamp(S.rep.transp + 2, 0, 100); } },
    { k: 'contrato', n: 'Fechar contrato prioritário', d: 'Ativa a proteção contínua de chips.', f: S => { (S.protec ||= {}).chips = 1; } }, { k: 'nada', n: 'Comprar no mercado', d: 'Aceita preço e fila do dia.', f: () => {} }] },
  rede: { t: 'Rede elétrica no limite: {reg}', x: 'O operador paga a grandes consumidores que reduzam a carga nos próximos 12 dias.', quando: (S, r) => aqui(S, r).some(s => s.live.it > 8), ops: [
    { k: 'ceder', n: 'Reduzir 30% da carga', d: 'Recebe por isso; treinos e serviços ficam mais lentos.', f: (S, r) => { for (const s of aqui(S, r)) { s.ceder = S.hour + 288; post(S, 'capacidade', Math.round(s.live.it * 46)); } G(S, r).comunidade.tmp += 12; conf(S, 1.5); } },
    { k: 'gerador', n: 'Assumir com geradores', v: 14000, d: 'Alivia a rede sem perder ritmo, mas emite mais.', f: (S, r) => { G(S, r).comunidade.tmp += 4; G(S, r).ambientalistas.tmp -= 9; S.rep.green = clamp(S.rep.green - 2, 0, 100); } }, { k: 'nada', n: 'Recusar', d: 'A cidade lembra quem não ajudou.', f: (S, r) => { G(S, r).comunidade.tmp -= 11; conf(S, -1); } }] },
  humanitaria: { t: 'Uma crise humanitária', x: 'Há pessoas da sua rede de parceiros e clientes na região afetada.', quando: () => true, ops: [
    { k: 'ajuda', n: 'Doar a agências humanitárias', v: 12000, d: 'Recursos e serviços gratuitos de tradução e informação.', f: S => { conf(S, 3); for (const r in S.society) G(S, r).comunidade.tmp += 3; } },
    { k: 'pessoas', n: 'Proteger equipe e parceiros', v: 5000, d: 'Trabalho remoto, apoio e flexibilidade de prazos.', f: S => { for (const p of S.staff) p.mood = Math.min(100, p.mood + 8); conf(S, 1); } }, { k: 'nada', n: 'Não se envolver', d: 'Sem custo.', f: S => conf(S, -1) }] },
  soberania: { t: 'Soberania de dados: {reg}', x: 'Serviços usados por órgãos públicos precisam guardar e processar dados no país (regra fictícia).', quando: (S, r) => S.products.length > 0 || tem(S, r), ops: [
    { k: 'local', n: 'Adaptar e certificar', v: 30000, d: 'Transparência e confiança dos reguladores.', f: (S, r) => { G(S, r).reguladores.tmp += 18; S.rep.transp = clamp(S.rep.transp + 5, 0, 100); } },
    { k: 'parceria', n: 'Operar com parceiro local', v: 9000, d: 'Mais barato, com menos controle.', f: (S, r) => { G(S, r).reguladores.tmp += 8; G(S, r).trabalhadores.tmp += 4; } }, { k: 'nada', n: 'Contestar a regra', d: 'A relação com o regulador azeda.', f: (S, r) => { G(S, r).reguladores.tmp -= 14; conf(S, -1); } }] },
};
export function abrirDilema(S, k, ctx = {}) {
  const D = DILEMAS[k], r = ctx.r || S.company.region; if (!D || S.decisions.length >= 3 || S.decisions.some(d => d.dil === k) || !D.quando(S, r)) return;
  const nome = s => s.replace('{reg}', REGIONS[r].n.split(' · ')[0]).replace('{rota}', ROTAS[ctx.rota]?.n || 'rotas marítimas');
  S.decisions.push({ id: uid(S, 'd'), t: nome(D.t), x: D.x, dil: k, r, ate: S.hour + 20 * 24, opts: D.ops.map(o => [o.k, o.n + (o.v ? ` (US$ ${preco(S, o.v).toLocaleString('pt-BR')})` : ''), o.d]) }); note(S, 'alerta', `Decisão pendente: ${nome(D.t)}.`, 'painel');
}
export function resolver(S, d, opt) { const o = DILEMAS[d.dil]?.ops.find(o => o.k === opt); if (!o) return no('Opção inválida.'); if (o.v && !can(S, preco(S, o.v))) return no('Caixa insuficiente para esta opção.'); if (o.v) paga(S, 'social', o.v); o.f(S, d.r); S.decisions = S.decisions.filter(x => x !== d); return yes(o.d); }
export function dailyGeo(S) {
  for (const k in PROTECOES) if (protecao(S, k)) post(S, 'logistica', -custoProtecao(S, k));
  for (const d of [...S.decisions]) if (d.ate && d.ate <= S.hour) { resolver(S, d, 'nada'); note(S, 'info', `Sem resposta a tempo: ${d.t}.`); }
}
export { day };
