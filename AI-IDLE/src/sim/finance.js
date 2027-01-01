// Finanças: empréstimos, investidores, impostos, valuation, fechamento mensal e falência.
import { REGIONS } from '../data/regions.js';
import { PARTS, MODULES } from '../data/hardware.js';
import { CATS, post, can, no, yes, note, emit, idx, day, clamp, sum, inflation, now, growth, frontier, rr } from './core.js';
import { avgScore } from './compute.js';
import { totalUsers } from './market.js';

export const rate = S => clamp((.045 + (60 - S.rep.trust) * .0006 + (S.cash < 0 ? .04 : 0)) * idx(S, 'juros'), .02, .3);
export const loanLimit = S => Math.max(25000, (S.stat.revM || 0) * 8 + S.assets * .35) - sum(S.loans, l => l.left);
export function borrow(S, v, months = 24) {
  v = Math.round(v); if (!(v > 0)) return no('Valor inválido.'); if (v > loanLimit(S)) return no(`Limite de crédito: US$ ${Math.round(loanLimit(S))}.`);
  const r = rate(S), m = clamp(months, 6, 60), pmt = v * (r / 12) / (1 - Math.pow(1 + r / 12, -m)); S.loans.push({ v, left: v, r, m, pmt, n: 0 }); post(S, 'emprestimo', v);
  return yes(`Empréstimo de US$ ${v} a ${(r * 100).toFixed(1)}% a.a.: ${m} parcelas de US$ ${Math.round(pmt)}.`);
}
export function repay(S, i) { const l = S.loans[i]; if (!l) return no('Empréstimo inexistente.'); if (!can(S, l.left)) return no('Caixa insuficiente.'); post(S, 'emprestimo', -l.left); S.loans.splice(i, 1); return yes('Empréstimo quitado.'); }

export function valuation(S) {
  const rev = (S.stat.revM || 0) * 12, prof = (S.stat.profM || 0) * 12, users = S.stat.users, best = S.models.filter(m => m.published).reduce((a, m) => Math.max(a, avgScore(m.s)), 0);
  const mult = clamp(6 + growth(S) * 6 + clamp(S.stat.revGrowth || 0, -.5, .5) * 8 + (best > frontier(S) * .85 ? 6 : 0), 3, 30) * (1 / idx(S, 'juros')) * (S.stat.hype || 1);
  return Math.max(0, rev * mult * (prof < 0 ? .7 : 1) + S.assets * .7 + S.cash + users * 18 + S.research.done.length * 40000 - sum(S.loans, l => l.left));
}
/** Rodada de investimento: entra caixa, sai participação (diluição) */
export function raiseRound(S) {
  if (S.lastRound && S.hour - S.lastRound < 180 * 24) return no('Investidores esperam ao menos 6 meses operacionais entre rodadas.');
  const v = valuation(S); if (v < 400000) return no('A empresa ainda não tem tração para atrair investidores (valor mínimo de US$ 400 mil).');
  const pct = .15, amount = Math.round(v * pct / (1 - pct) * clamp(1 / idx(S, 'juros'), .5, 1.3)); post(S, 'investidores', amount); S.equity *= 1 - pct; S.lastRound = S.hour; S.stat.hype = Math.min(1.25, (S.stat.hype || 1) + .05);
  return yes(`Rodada concluída: US$ ${amount} por ${pct * 100}% da empresa. Sua participação: ${(S.equity * 100).toFixed(1)}%.`);
}
export function dailyFinance(S) {
  for (const l of S.loans) { const int = l.left * l.r / 365; post(S, 'juros', -int); }
  if (S.cash < 0) { S.bankrupt++; post(S, 'juros', S.cash * .0006); if (S.bankrupt === 1) note(S, 'alerta', S.mode === 'sandbox' ? 'Caixa negativo no sandbox: ajuste o saldo ou ative recursos ilimitados em Finanças.' : 'Caixa negativo! Corte custos, venda ativos, peça crédito ou busque investidores. Após 45 dias operacionais (11d 6h de calendário), a empresa fecha.', 'financas'); if (S.bankrupt > 45 && S.mode !== 'sandbox') S.over = 'falencia'; } else S.bankrupt = 0;
  S.today = {};
}
export function monthly(S) {
  const M = S.month, rev = sum(Object.keys(M).filter(k => CATS[k][1] === 1 && !CATS[k][2]), k => M[k]), exp = -sum(Object.keys(M).filter(k => CATS[k][1] === 0 && !CATS[k][2]), k => M[k]);
  const prof = rev - exp, tax = prof > 0 ? prof * REGIONS[S.company.region].tax : 0; if (tax) post(S, 'impostos', -tax);
  for (const l of S.loans) { const int = 0, princ = Math.min(l.left, l.pmt - l.left * l.r / 12); l.left -= Math.max(0, princ); post(S, 'emprestimo', -Math.max(0, princ)); l.n++; }
  S.loans = S.loans.filter(l => l.left > 1);
  const dep = S.assets * .02; S.assets = Math.max(0, S.assets - dep); // depreciação contábil (sem efeito de caixa)
  const prev = S.stat.revM || 0; S.stat.revM = rev; S.stat.profM = prof - tax; S.stat.revGrowth = prev > 1000 ? clamp(rev / prev - 1, -1, 2) : 0;
  S.months.push({ d: day(S), t: now(S), M: { ...M, impostos: (M.impostos || 0) }, rev, exp: exp + tax, dep, users: S.stat.users, tok: S.stat.tokOut, kwh: S.tot.kwh, wc: S.tot.wc }); if (S.months.length > 120) S.months.shift();
  S.month = {}; S.stat.valuation = valuation(S); emit('month');
}
export const capex = (S, v) => { S.assets += v; };
export function snapshot(S) {
  S.hist.push([day(S), Math.round(S.cash), Math.round(S.stat.users), Math.round(S.stat.valuation), +(S.stat.tokOut).toFixed(1), Math.round(S.stat.kwIT), Math.round(S.rep.trust), Math.round(S.rep.green), +(S.tot.wc).toFixed(1)]);
  if (S.hist.length > 1500) S.hist.splice(0, S.hist.length - 1500);
}
