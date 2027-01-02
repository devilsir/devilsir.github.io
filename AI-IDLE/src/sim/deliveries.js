import {sandboxFlag} from './sandbox.js';
import {calendarDuration} from './calendar.js';
import { PARTS } from '../data/hardware.js';
import { note, emit, yes, no, rnd } from './core.js';

export const TRANSPORTS = Object.freeze({
  correio: { n: 'Correio econômico', price: .75, time: 1.25, risk: .07, event: 'Extravio temporário no centro de distribuição', delay: 48 },
  caminhao: { n: 'Caminhão', price: 1, time: 1, risk: .05, event: 'Caminhão quebrou durante o percurso', delay: 36 },
  expresso: { n: 'Entrega expressa', price: 1.65, time: .65, risk: .035, event: 'Veículo expresso ficou retido no trânsito', delay: 24 },
  aviao: { n: 'Transporte aéreo', price: 2.8, time: .42, risk: .025, event: 'Voo cancelado por condições meteorológicas', delay: 36 }
});
export const transportFor = mode => TRANSPORTS[mode] || TRANSPORTS.caminhao;
export function transportIncident(S, o) {
  if (!o.transport || o.transitChecked || o.eta > o.tot * .5) return;
  o.transitChecked = true;
  const m = transportFor(o.transport), roll = rnd(S);
  if (roll >= m.risk) return;
  const crash = o.transport === 'aviao' && roll < .001;
  const delay = crash ? 120 : m.delay;
  o.eta += delay; o.tot += delay; o.late = true;
  o.incident = crash ? 'Acidente com avião de carga; reposição pelo fornecedor' : m.event;
  const st = destination(S, o.reg, o.site);
  note(S, 'alerta', `${o.incident}: ${PARTS[o.part]?.n || o.part}, atraso de ${calendarDuration(delay)}. ${st?.name || ''}`, 'hardware', {tab:'Entregas',site:st?.id});
}
export const destination = (S, region, id) => S.sites.find(st => st.id === id) || S.sites.find(st => st.region === region) || S.sites[0];
export const mailbox = st => st.mailbox || [];
export const incoming = (S, st) => S.orders.filter(o => destination(S, o.reg, o.site)?.id === st.id);
export const readyCount = S => S.sites.reduce((n, st) => n + mailbox(st).length, 0);
export function putInStock(S, part, qty, used) {
  const i = S.inventory.find(x => x.part === part && !!x.used === !!used);
  if (i) i.qty += qty; else S.inventory.push({ part, qty, used: !!used });
}
export function advanceDeliveries(S,instantOnly=false) {
  const instant=sandboxFlag(S,'instantDelivery');
  if(instantOnly&&!instant)return;
  const batches = new Map(), pending = [];
  for (const o of S.orders) {
    if (!instant&&--o.eta > 0) { transportIncident(S, o); pending.push(o); continue; }
    const st = destination(S, o.reg, o.site);
    if (!st || (!instant&&st.building > 0)) { o.eta = 1; pending.push(o); continue; }
    (st.mailbox ||= []).push({ ...o, site: st.id, eta: 0, arrived: S.hour });
    const ids=batches.get(st.id)||[];ids.push(o.id);batches.set(st.id,ids);
  }
  S.orders = pending;
  for (const [id, ids] of batches) {
    const count=ids.length;
    const st = S.sites.find(x => x.id === id);
    note(S, 'bom', `Entrega em ${st.name}: ${count} ${count === 1 ? 'encomenda' : 'encomendas'} chegaram ao local.`, 'hardware', {tab:'Entregas',site:id});
    emit('delivery', { site: id, count, ids, instant });
    emit('sfx', 'deliver');
  }
}
export function collectDelivery(S, siteId, id = null) {
  const st = S.sites.find(s => s.id === siteId);
  if (!st) return no('Instalação não encontrada.');
  const requested=Array.isArray(id)?new Set(id):null;
  const picked = mailbox(st).filter(o => id === null || (requested?requested.has(o.id):o.id === id));
  if (!picked.length) return no('Nenhuma encomenda disponível para retirada.');
  const ids = new Set(picked.map(o => o.id));
  st.mailbox = mailbox(st).filter(o => !ids.has(o.id));
  for (const o of picked) putInStock(S, o.part, o.qty, o.used);
  emit('pickup', { site: siteId, count: picked.length });
  emit('sfx', 'success');
  const q = picked.reduce((v, o) => v + o.qty, 0);
  return yes(`${q} ${q === 1 ? 'peça recolhida' : 'peças recolhidas'} em ${st.name}, disponíveis no estoque.`);
}
