import {sandboxFlag,SANDBOX_ORDER_LIMIT} from './sandbox.js';
import {calendarDuration} from './calendar.js';
// Instalações: planta, energia, calor, água, hardware, estoque e entregas. Passo de 1 hora.
import { MODULES, PARTS, SITE_TYPES, SUPPLIERS, KITS, CLOUD } from '../data/hardware.js';
import { REGIONS, ENERGY_CONTRACTS } from '../data/regions.js';
import { S0 } from './state0.js';
import { destination, advanceDeliveries, putInStock, transportFor, TRANSPORTS } from './deliveries.js';
import { rnd, rr, uid, post, can, no, yes, note, emit, idx, has, now, day, clamp, sum, inflation, DAY } from './core.js';
import { serverWatts, cloudPrice, cloudQuota } from './compute.js';
import { PORTES, porteDe } from '../data/geo.js';
import { disponivel, usar } from './agua.js';
import { idxP, moratoria } from './geo.js';
import { dayLight, weatherAt, strikeLightning } from './daylight.js';
import { marketRefError } from './model-lifecycle.js';
import { upgradeLevel,stationMultiplier,researchMultiplier } from './stations.js';
import { limites, nivelDe, nomeNivel, tamanho, desloca, impedido, ganho, subida, areaPaga } from './niveis.js';

/** Parâmetros da instalação: escritório ou o porte do datacenter */
export const tipoDe = st => porteDe(st) || SITE_TYPES[st.type];

// ---------- planta
export const site = (S, id) => S.sites.find(s => s.id === id);
export const dims = (type, rot) => { const m = MODULES[type]; return rot % 2 ? [m.h, m.w] : [m.w, m.h]; };
export const center = m => { const [w, h] = dims(m.t, m.r); return [m.x + w / 2, m.y + h / 2]; };
export function fits(st, type, x, y, r, ignore, f = 0) {
  const [w, h] = dims(type, r), T = tamanho(st, f); if (!T || impedido(type, f) || x < 0 || y < 0 || x + w > T[0] || y + h > T[1]) return false;
  for (const m of st.mods) { if (m.id === ignore || nivelDe(m) !== f) continue; const [a, b] = dims(m.t, m.r); if (x < m.x + a && x + w > m.x && y < m.y + b && y + h > m.y) return false; }
  return true;
}
export const modPrice = (S, t, reg) => Math.round(MODULES[t].price * inflation(S) * S.diff.cost * (MODULES[t].g === 'Energia' && MODULES[t].lead ? idx(S, 'trafo') : 1) * (reg ? .7 + REGIONS[reg].rent * .3 : 1));
export function place(S, st, t, x, y, r = 0, f = 0) {
  const M = MODULES[t]; if (!M) return no('Módulo desconhecido.');
  if (st.building) return no('A obra desta instalação ainda não terminou.');
  if (M.need && !has(S, M.need) && !sandboxFlag(S,'allEquipment')) return no('Requer pesquisa antes.');
  const imp = impedido(t, f); if (imp) return no(imp); if (!fits(st, t, x, y, r, null, f)) return no('Não cabe aqui.');
  if (st.type === 'escritorio' && ['subest', 'torre'].includes(t)) return no('Só em datacenters.');
  const c = modPrice(S, t, st.region); if (!can(S, c)) return no('Caixa insuficiente.');
  if (M.kwCap >= 8000 && siteGrid(S, st.region) + M.kwCap > REGIONS[st.region].grid * 2.2) return no('A rede elétrica local não comporta mais essa conexão. Considere outra região.');
  post(S, 'obras', -c); const m = { id: uid(S, 'm'), t, x, y, r, w: 0 }; if (f) m.f = f;
  if (M.lead && !sandboxFlag(S,'instantConstruction')) m.wait = Math.round(M.lead * idx(S, 'trafo') * (protest(S, st.region) ? 1.6 : 1)) * 24;
  st.mods.push(m); st._l = null; S.stat.placed++; emit('site', st.id); emit('sfx', 'place');
  return yes(m.wait ? `${M.n} encomendado: ${calendarDuration(m.wait)} até energizar.` : `${M.n} instalado.`);
}
export function upgradeInfo(S,st,m){
  const M=MODULES[m?.t];if(!M||(!M.desk&&!M.lab))return null;
  const level=upgradeLevel(m),cost=level<3?Math.round(modPrice(S,m.t,st.region)*(level===1?.65:1.05)):0;
  return {level,cost,max:level===3,now:M.desk?stationMultiplier(m):researchMultiplier(m),next:M.desk?stationMultiplier({level:level+1}):researchMultiplier({level:level+1}),kind:M.desk?'produtividade':'pesquisa'};
}
export function upgradeModule(S,st,id){
  const m=st.mods.find(q=>q.id===id),info=upgradeInfo(S,st,m);
  if(!info||info.max||st.building||m.wait>0)return no('Melhoria indisponível.');
  if(!can(S,info.cost))return no('Caixa insuficiente.');
  post(S,'obras',-info.cost);m.level=info.level+1;st._l=null;emit('site',st.id);return yes('Melhoria concluída: nível '+m.level+'.');
}
const protest = (S, reg) => S.society[reg].protests.length > 0;
const siteGrid = (S, reg) => sum(S.sites.filter(s => s.region === reg), s => layout(S, s).kw);
export function moveMod(S, st, id, x, y, r, f = 0) {
  const m = st.mods.find(q => q.id === id); if (!m) return no('Módulo não encontrado.');
  const imp = impedido(m.t, f); if (imp) return no(imp); if (!fits(st, m.t, x, y, r, id, f)) return no('Não cabe aqui.');
  if (f) m.f = f; else delete m.f; delete m.legacyExterior; m.x = x; m.y = y; m.r = r; st._l = null; emit('site', st.id); return yes('Reposicionado.');
}
const overlapArea=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
function accessZones(st,f){
 const zones=[];
 if(f===0){const q=Math.max(2,Math.round(st.w/2.4)),x=(Math.floor(q/2)+.5)*st.w/q;zones.push({x:x-.85,y:st.h-.8,w:1.7,h:.8,n:'porta principal'});if(st.patio)zones.push({x:st.w-.8,y:st.h*.675-.6,w:.8,h:1.2,n:'porta do pátio'});}
 if(f==='p')zones.push({x:0,y:st.h*.675-.6,w:.8,h:1.2,n:'acesso ao pátio'});
 if(typeof f==='number'&&(st.up||st.sub))zones.push({x:st.w-1.7,y:0,w:1.4,h:.9,n:'acesso ao elevador'});
 return zones;
}
export function rotationInfo(st,id){
 const m=st.mods.find(q=>q.id===id);if(!m||!MODULES[m.t])return no('Módulo não encontrado.');
 if(st.building)return no('A instalação está em obras.');
 const f=nivelDe(m),r=((Number(m.r)||0)+1)%4,[cx,cy]=center(m),[w,h]=dims(m.t,r),[ow,oh]=dims(m.t,m.r),x=cx-w/2,y=cy-h/2,T=tamanho(st,f),imp=impedido(m.t,f);
 if(imp)return no(imp);
 if(!T||x<0||y<0||x+w>T[0]||y+h>T[1])return no('Não há espaço para girar sem sair da área. Use Mover para reposicionar.');
 if(!fits(st,m.t,x,y,r,id,f))return no('Outro móvel ou equipamento cobre parte da posição após o giro. Use Mover para liberar espaço.');
 for(const z of accessZones(st,f))if(overlapArea({x,y,w,h},z)>overlapArea({x:m.x,y:m.y,w:ow,h:oh},z)+1e-8)return no('Girar bloquearia '+z.n+'. Use Mover.');
 return yes('Giro disponível.',{x,y,r,f});
}
export function rotateMod(S,st,id){
 const info=rotationInfo(st,id);if(!info.ok)return info;
 const m=st.mods.find(q=>q.id===id);
 Object.assign(m,{x:info.x,y:info.y,r:info.r});st._l=null;emit('site',st.id);
 return yes('Girado 90°.');
}
export const resaleModule=m=>Math.round(MODULES[m.t].price*.4);
export function removeMod(S, st, id) {
  const i = st.mods.findIndex(q => q.id === id); if (i < 0) return no('Módulo não encontrado.');
  if (st.servers.some(v => v.mod === id)) return no('Retire os servidores antes de vender.');
  const m = st.mods[i], back = resaleModule(m); st.mods.splice(i, 1); st._l = null; post(S, 'revenda', back); emit('site', st.id);
  return yes(`Vendido. Revenda: US$ ${back}.`);
}
export function obrasAtivas(st) {
  st.obras ||= {};
  if (st.obra) { const o = st.obra; if (OBRAS[o.q] && !st.obras[o.q]) st.obras[o.q] = o; delete st.obra; }
  return st.obras;
}
export function expandInfo(S, st) {
  const T = tipoDe(st), dw = Math.max(0, Math.min(4, T.max - st.w)), dh = Math.ceil(dw / 2);
  const obras = obrasAtivas(st), up = (st.up || 0) + (obras.andar ? 1 : 0), sub = (st.sub || 0) + (obras.subsolo ? 1 : 0), patio = (st.patio || 0) + (obras.patio ? 5 : 0);
  const area = (st.w + dw) * (st.h + dh) - st.w * st.h, taxa = (st.type === 'escritorio' ? 85 : 260) * REGIONS[st.region].rent * inflation(S) * S.diff.cost;
  return { atual: st.w, max: T.max, dw, dh, cheio: dw === 0, custo: Math.round(taxa * (area * (1 + up * .8 + sub * 1.2) + patio * dh * .35)) };
}
export function expand(S, st) {
  if (st.building) return no('A obra desta instalação ainda não terminou.');
  const i = expandInfo(S, st); if (i.cheio) return no('A ampliação lateral está no limite. Andares, subsolo e pátio têm limites próprios.'); const mo = st.type === 'datacenter' && moratoria(S, st.region, st.porte); if (mo) return no(`Moratória em vigor: ${mo.t}.`);
  if (!can(S, i.custo)) return no('Caixa insuficiente.');
  post(S, 'obras', -i.custo); st.w += i.dw; st.h += i.dh; st._l = null; emit('site', st.id); return yes(`${st.name} ampliado lateralmente.`);
}
export const expandCost = (S, st) => expandInfo(S, st).custo;
export const OBRAS = { andar: { n: 'Mais um andar', k: 'up', d: 'Novo andar coberto, sem consumir o limite de expansão lateral.' }, subsolo: { n: 'Subsolo', k: 'sub', d: 'Nível enterrado independente para servidores, baterias e reservatórios.' }, patio: { n: 'Pátio externo', k: 'patio', d: 'Área a céu aberto que pode ser ampliada em etapas de 5 m, com limite independente do prédio.' } };
export function obraInfo(S, st, q) {
  const o = OBRAS[q], lim = limites(st), dc = st.type === 'datacenter', passo = q === 'patio' ? 5 : 1, atual = st[o.k] || 0, area = st.w * st.h, taxa = (dc ? 260 : 85) * REGIONS[st.region].rent * inflation(S) * S.diff.cost;
  return { atual, max: lim[o.k], passo, cheio: atual + passo > lim[o.k], emAndamento: obrasAtivas(st)[q] || null, custo: Math.round(taxa * (q === 'andar' ? area * 1.1 * (1 + .15 * atual) : q === 'subsolo' ? area * 1.7 : 5 * st.h * .35)), dias: sandboxFlag(S,'instantConstruction')?0:Math.round((q === 'andar' ? (dc ? 20 : 12) : q === 'subsolo' ? (dc ? 30 : 18) : 4) * (protest(S, st.region) ? 1.6 : 1)) };
}
export function ampliar(S, st, q) {
  if (!OBRAS[q]) return no('Obra inválida.'); if (st.building) return no('A obra desta instalação ainda não terminou.');
  const i = obraInfo(S, st, q); if (i.emAndamento) return no('Já há uma obra deste tipo em andamento.'); if (i.cheio) return no('O limite deste tipo de ampliação já foi atingido.'); const mo = q !== 'patio' && st.type === 'datacenter' && moratoria(S, st.region, st.porte); if (mo) return no(`Moratória em vigor: ${mo.t}.`);
  if (!can(S, i.custo)) return no('Caixa insuficiente.'); post(S, 'obras', -i.custo); obrasAtivas(st)[q] = { q, h: i.dias * 24 }; if(sandboxFlag(S,'instantConstruction'))tocarObra(S,st,true); emit('sfx', 'build'); return yes(i.dias?`Obra iniciada: ${calendarDuration(i.dias*24)}.`:'Obra concluída.');
}
function tocarObra(S, st, instant=false) {
  const obras = obrasAtivas(st); let mudou = false;
  for (const [q, o] of Object.entries(obras)) {
    if (!OBRAS[q] || (!instant&&--o.h > 0)) continue;
    const i = obraInfo(S, st, q); st[OBRAS[q].k] = i.atual + i.passo; delete obras[q]; mudou = true;
    note(S, 'bom', `${st.name}: ${q === 'andar' ? nomeNivel(st.up) : OBRAS[q].n.toLowerCase()} pronto.`, 'construir');
  }
  if (mudou) { st._l = null; emit('site', st.id); }
}
export const newSiteCost = (S, type, reg, porte = 'regional') => Math.round((type === 'escritorio' ? 9000 : PORTES[porte].base * idx(S, 'obra', reg)) * REGIONS[reg].rent * inflation(S) * S.diff.cost);
export function newSite(S, type, reg, name, porte = 'regional') {
  const P = type === 'datacenter' ? PORTES[porte] : null; if (type === 'datacenter' && !P) return no('Porte inválido.'); const c = newSiteCost(S, type, reg, porte); if (!can(S, c)) return no('Caixa insuficiente.');
  const soc = S.society[reg]; if (P) {
    if (soc.groups.comunidade.v < P.com) return no(`A comunidade local rejeita um projeto deste porte (aprovação ${Math.round(soc.groups.comunidade.v)}, mínimo ${P.com}). Dialogue e trate as causas antes.`);
    const mo = moratoria(S, reg, porte); if (mo) return no(`Moratória em vigor: ${mo.t}. Datacenters de borda seguem permitidos.`); if (soc.pause > S.hour) return no('Você congelou novas obras nesta região.');
    if (P.grid >= 900 && siteGrid(S, reg) + P.grid > REGIONS[reg].grid * 2.2) return no('A rede elétrica local não comporta mais um projeto deste porte.');
  }
  post(S, 'obras', -c); const T = P || SITE_TYPES[type];
  const delay = P && !sandboxFlag(S,'instantConstruction') ? Math.round(P.build * (protest(S, reg) ? 1.8 : 1) * (REGIONS[reg].reg || 1) * idx(S, 'obra', reg)) * 24 : 0;
  const st = S0.site(uid(S, 's'), type, reg, name || `${P ? (porte === 'hiper' || porte === 'campus' ? T.n : 'Datacenter ' + T.n.toLowerCase()) : T.n} ${REGIONS[reg].n.split(' · ')[0]}`, porte); st.building = delay; S.sites.push(st); emit('sites');
  return yes(delay ? `Obra iniciada: ${calendarDuration(delay)}.` : 'Instalação pronta para montar.', { site: st });
}

/** Resumo derivado da planta: capacidades e conexões automáticas por proximidade */
export function layout(S, st) {
  if (st._l) return st._l;
  const L = { kw: tipoDe(st).grid, tank: 0, reuso: 0, desks: 0, slots: [], ups: 0, gen: 0, batt: 0, solar: 0, lab: 0, holo: 0, rest: 0, joy: 0, meet: 0, learn: 0, data: 0, noc: 0, tb: 0, fiber: st.type === 'escritorio' ? 4 : 0, fire: 0, guard: 0, fence: 0, camera: 0, audit: 0, experiment: 0, secmon: 0, cyber: 0, backup: 0, pw: .25, air: [], liq: [], links: [], heatrec: 0, heads: [] };
  const sw = [], racks = [];
  for (const m of st.mods) {
    const gn = ganho(m), M = gn === 1 ? MODULES[m.t] : { ...MODULES[m.t], ...(MODULES[m.t].cool ? { cool: MODULES[m.t].cool * gn } : { solar: MODULES[m.t].solar * gn }) }; if (m.wait > 0) continue;
    if (M.kwCap) L.kw += M.kwCap; if (M.desk) L.desks++; if (M.ups) L.ups += M.ups; if (M.gen) L.gen += M.gen; if (M.batt) L.batt += M.batt; if (M.solar) L.solar += M.solar;
    for (const k of ['lab', 'holo', 'rest', 'joy', 'meet', 'learn', 'data', 'noc', 'tb', 'fiber', 'fire', 'guard', 'fence', 'camera', 'audit', 'experiment', 'secmon', 'cyber', 'backup', 'heatrec', 'tank', 'reuso']) if (M[k]) L[k] += M[k] * (k==='lab'?researchMultiplier(m):1);
    if (M.pw) L.pw += M.pw; if (M.ports) sw.push({ m, left: M.ports, fast: M.gbps >= 400, quality: M.netQuality??(M.gbps>=400?1:.76), deskOnly:!!M.deskOnly });
    if (M.cool) (M.liq ? L.liq : L.air).push({ m, M, left: M.cool }); if (M.slots) racks.push(m);
  }
  L.kwBuilt = L.kw; L.air.sort((a, b) => b.M.cop - a.M.cop);
  const dist = (a, b) => { const p = center(a), q = center(b); return Math.abs(p[0] + desloca(st, a.f) - q[0] - desloca(st, b.f)) + Math.abs(p[1] - q[1]) + subida(a, b, st); };
  const liqLeft = L.liq.map(x => ({ x, left: x.M.cool }));
  for (const r of [...racks].sort((a,b)=>Number(!!MODULES[a.t].small)-Number(!!MODULES[b.t].small))) {
    const M = MODULES[r.t], o = { m: r, M, net: M.small ? 1 : 0, fast: false, netQuality: .4, networkId: null, cdu: null };
    const c = sw.filter(s => (M.small||!s.deskOnly) && s.left >= (M.racks || 1) && dist(s.m, r) <= 12 + (M.racks || 0)).sort((a,b)=>b.quality-a.quality||dist(a.m,r)-dist(b.m,r))[0];
    if(c){c.left-=M.racks||1;o.net=1;o.fast=c.fast;o.netQuality=c.quality;o.networkId=c.m.id;L.links.push({a:c.m.id,b:r.id,k:'net'});}
    if (M.liquid) { const c = liqLeft.filter(q => q.left > 0 && dist(q.x.m, r) <= 12 + (M.racks || 0)).sort((a, b) => dist(a.x.m, r) - dist(b.x.m, r))[0]; if (c) { c.left -= 90 * (M.racks ? 4 : 1); o.cdu = c.x.m.id; L.links.push({ a: c.x.m.id, b: r.id, k: 'agua' }); } }
    L.slots.push(o);
  }
  const order=new Map(racks.map((r,i)=>[r.id,i]));L.slots.sort((a,b)=>order.get(a.m.id)-order.get(b.m.id));
  L.byMod = Object.fromEntries(L.slots.map(s => [s.m.id, s]));
  return st._l = L;
}

// ---------- mercado de peças
export function dailyHardwareReleases(S) {
  const today=now(S), releases=Object.entries(PARTS).filter(([id,p])=>Date.parse(p.from)>today-864e5 && Date.parse(p.from)<=today && !p.need);
  if(releases.length)note(S,'info','Novas peças no mercado: '+releases.map(([,p])=>p.n).join(', ')+'.','hardware',{tab:'Comprar'});
}
export const available = (S,id)=>!!PARTS[id]&&(sandboxFlag(S,'allEquipment')||(now(S)>=Date.parse(PARTS[id].from)&&(!PARTS[id].need||has(S,PARTS[id].need))));
export const kitAvailable=(S,k)=>!!k&&(sandboxFlag(S,'allEquipment')||!k.need||has(S,k.need))&&kitParts(k).every(([id])=>available(S,id));
export const cloudAvailable=(S,c)=>!!c&&(sandboxFlag(S,'allEquipment')||now(S)>=Date.parse(c.from));
export function partPrice(S, id, sup = 'global', reg = S.company.region) {
  const P = PARTS[id], U = SUPPLIERS.find(u => u.id === sup), R = REGIONS[reg], age = Math.max(0, (now(S) - Date.parse(P.from)) / (365 * DAY));
  const base = P.price * Math.pow(P.t === 'gpu' ? .87 : .93, Math.min(6, age));
  const k = P.t === 'gpu' ? idxP(S, 'chips', P.ctrl ? reg : undefined) * Math.sqrt(idxP(S, 'memoria')) : P.t === 'ram' || P.t === 'ssd' ? idxP(S, 'memoria') : 1;
  return base * k * U.price * spec1(S, 'hw') * S.diff.cost * (1 + (idxP(S, 'frete', reg) - 1) * .2 * U.exposure);
}
const spec1 = (S, k) => S.specBonus[k] || 1;
export const freight = (S, sup, reg, val, mode = 'caminhao') => { const U = SUPPLIERS.find(u => u.id === sup); return (val * .035 * REGIONS[reg].port * idxP(S, 'frete', reg) * U.exposure + 12) * transportFor(mode).price; };
export function leadDays(S, id, sup, reg, mode = 'caminhao') {
  if(sandboxFlag(S,'instantDelivery'))return 0;
  const P = PARTS[id], U = SUPPLIERS.find(u => u.id === sup), R = REGIONS[reg];
  let d = P.lead * U.lead * Math.pow(P.t === 'gpu' ? idxP(S, 'chips', reg) : idxP(S, 'memoria'), 1.6) + 2 * R.port * U.exposure * Math.pow(idxP(S, 'frete', reg), 1.5);
  if (P.ctrl && R.ctrl) d *= 1 + 2.2 * R.ctrl; return Math.max(1, Math.round(d * transportFor(mode).time));
}
/** Escassez limita a quantidade disponível, não só o preço */
export function stockOf(S, id, sup) {
  if(sandboxFlag(S,'unlimitedStock'))return SANDBOX_ORDER_LIMIT;
  const P = PARTS[id]; let q = P.t === 'gpu' ? (P.cls === 'datacenter' ? 64 : 120) : 600;
  q *= Math.pow(P.t === 'gpu' ? idxP(S, 'chips') : P.t === 'ram' || P.t === 'ssd' ? idxP(S, 'memoria') : 1, -2.2) * (sup === 'global' ? 1 : sup === 'regional' ? .35 : .2) * (1 + S.hour / 3000);
  return Math.max(0, Math.floor(q) - (S.sold[id + sup] || 0));
}
export function partQuote(S, id, qty, sup, reg, mode = 'caminhao') {
  const disc = qty >= 64 ? .9 : qty >= 16 ? .95 : 1, value = partPrice(S,id,sup,reg) * qty * disc;
  const shipping = freight(S,sup,reg,value,mode);
  return { value, shipping, total:value+shipping, days:leadDays(S,id,sup,reg,mode) };
}
export function buyPart(S, id, qty, sup = 'global', reg = S.company.region, siteId, mode = 'caminhao') {
  const dest = destination(S, reg, siteId); if (!dest || (siteId && dest.id !== siteId)) return no('Escolha uma instalação para receber a entrega.'); reg = dest.region;
  qty = Math.floor(qty); if (!Number.isSafeInteger(qty)||!(qty > 0)||qty>SANDBOX_ORDER_LIMIT||!SUPPLIERS.some(x=>x.id===sup)) return no('Quantidade inválida.'); if (!available(S, id)) return no('Ainda não disponível.');
  const P = PARTS[id]; if (!sandboxFlag(S,'allEquipment')&&P.ctrl && REGIONS[reg].ctrl >= 1 && P.tf > 2400) return no('Exportação deste acelerador não licenciada para a região (regra simulada). Avalie a cadeia alternativa.');
  if (stockOf(S, id, sup) < qty) return no(`Estoque do fornecedor: ${stockOf(S, id, sup)} un.`);
  if (!Object.hasOwn(TRANSPORTS,mode)) return no('Transporte inválido.'); const {value:v,shipping:f,days} = partQuote(S,id,qty,sup,reg,mode);
  if (!can(S, v + f)) return no('Caixa insuficiente.');
  post(S, 'hardware', -v); post(S, 'logistica', -f);
  const eta=queueOrder(S,id,qty,sup,dest,mode,days,f);
  if(sandboxFlag(S,'instantDelivery')){advanceDeliveries(S,true);return yes(qty+'× '+P.n+' chegou à caixa de '+dest.name+'.');}
  return yes(`${qty}× ${P.n}: chega em ${dest.name} em ${calendarDuration(eta)}.`);
}
function queueOrder(S,id,qty,sup,dest,mode,days,shipping){
 S.sold[id+sup]=(S.sold[id+sup]||0)+qty;
 const late=sandboxFlag(S,'instantDelivery')?1:rnd(S)>SUPPLIERS.find(u=>u.id===sup).rel?1.6:1,eta=Math.round(days*late)*24;
 S.orders.push({id:uid(S,'o'),part:id,qty,eta,tot:eta,sup,reg:dest.region,site:dest.id,used:sup==='usado',late:late>1,transport:mode,shipping});
 return eta;
}
export const kitParts = k => { const p = k.parts; return [[p.board, 1], [p.cpu, 1], p.ram, p.ssd, p.gpu, [p.psu, 1]]; };
export const kitPrice = (S, k, sup, reg) => sum(kitParts(k), ([id, q]) => partPrice(S, id, sup, reg) * q);
export const kitQuote = (S,k,qty,sup,reg,mode='caminhao') => kitParts(k).reduce((a,[id,n])=> {const q=partQuote(S,id,n*qty,sup,reg,mode);return {value:a.value+q.value,shipping:a.shipping+q.shipping,total:a.total+q.total,days:Math.max(a.days,q.days)};},{value:0,shipping:0,total:0,days:0});
export function buyKit(S, kid, qty, sup = 'global', reg = S.company.region, siteId, mode = 'caminhao') {
  const dest = destination(S, reg, siteId); if (!dest || (siteId && dest.id !== siteId)) return no('Escolha uma instalação para receber a entrega.'); reg = dest.region;
  const k = KITS.find(x => x.id === kid); if (!k || !kitAvailable(S,k) || !Object.hasOwn(TRANSPORTS,mode)) return no('Kit ou transporte inválido.'); qty = Math.floor(qty); if (!Number.isSafeInteger(qty)||!(qty > 0)||qty>SANDBOX_ORDER_LIMIT||!SUPPLIERS.some(x=>x.id===sup)) return no('Quantidade inválida.');
  for (const [id, q] of kitParts(k)) { if(q*qty>SANDBOX_ORDER_LIMIT)return no('Quantidade acima do limite por operação.'); if (!available(S, id)) return no(`${PARTS[id].n} ainda não está disponível.`); if (!sandboxFlag(S,'allEquipment')&&PARTS[id].ctrl && REGIONS[reg].ctrl >= 1 && PARTS[id].tf > 2400) return no('Exportação deste acelerador não licenciada para a região.'); if (stockOf(S, id, sup) < q * qty) return no(`Sem estoque suficiente de ${PARTS[id].n}: ${stockOf(S, id, sup)} un.`); }
  const quotes=kitParts(k).map(([id,q])=>({id,qty:q*qty,...partQuote(S,id,q*qty,sup,reg,mode)}));
  const total=sum(quotes,x=>x.total),value=sum(quotes,x=>x.value),shipping=total-value;
  if(!can(S,total))return no('Caixa insuficiente (inclui frete).');
  post(S,'hardware',-value);post(S,'logistica',-shipping);
  if(S.cash<0&&S.cash>-1e-6)S.cash=0;
  for(const q of quotes)queueOrder(S,q.id,q.qty,sup,dest,mode,q.days,q.shipping);
  if(sandboxFlag(S,'instantDelivery'))advanceDeliveries(S,true);
  return yes(`Peças de ${qty}× ${k.n} ${sandboxFlag(S,'instantDelivery')?'entregues':'encomendadas'}. Retire as peças na caixa de entregas de ${dest.name} para montar o servidor.`);
}
export const inv = (S, id) => sum(S.inventory.filter(i => i.part === id), i => i.qty);
function take(S, id, q) { let used = 0; for (const i of S.inventory) if (i.part === id && q > 0) { const k = Math.min(q, i.qty); i.qty -= k; q -= k; if (i.used) used += k; } S.inventory = S.inventory.filter(i => i.qty > 0); return used; }
const give = putInStock;

/** Regras físicas de montagem. Devolve a lista de problemas */
export function checkBuild(P) {
  if(!P||typeof P!=='object')return ['Escolha uma peça de cada tipo.'];
  const e = [], B = PARTS[P.board], C = PARTS[P.cpu], G = PARTS[P.gpu?.[0]], R = PARTS[P.ram?.[0]], D = PARTS[P.ssd?.[0]], F = PARTS[P.psu];
  if ([B,C,G,R,D,F].some((p,i)=>!p||p.t!==['board','cpu','gpu','ram','ssd','psu'][i])) return ['Escolha uma peça de cada tipo.'];
  if ([P.gpu,P.ram,P.ssd].some(a=>!Number.isSafeInteger(a[1])||a[1]<1)) return ['As quantidades precisam ser números inteiros positivos.'];
  if (C.sock !== B.sock) e.push('O processador não encaixa nesta placa.'); if (R.sock !== B.sock) e.push('O tipo de RAM não é compatível com a placa.');
  if (P.gpu[1] > B.gpus) e.push(`A placa aceita até ${B.gpus} GPU(s).`); if (!B.cls.includes(G.cls)) e.push('Esta classe de GPU não encaixa neste chassi.');
  if (P.ram[1] > B.rams) e.push(`Até ${B.rams} módulos de RAM.`); if (P.ssd[1] > B.ssds) e.push(`Até ${B.ssds} SSDs.`);
  const w = serverWatts({ parts: P }) * F.eff; if (w > F.out) e.push(`Fonte insuficiente: precisa de ${Math.round(w)} W e entrega ${F.out} W.`);
  return e;
}
export function assemblyQuote(S,P) {
  const errors=checkBuild(P);
  const parts=errors.length?[]:kitParts({parts:P}).map(([id,qty])=>({id,qty,stock:inv(S,id),missing:Math.max(0,qty-inv(S,id))}));
  const missing=parts.filter(x=>x.missing);
  const auto=sandboxFlag(S,'assembleWithoutParts'),extra=auto?sum(missing,x=>partPrice(S,x.id,'global')*x.missing):0;
  if(auto&&missing.some(x=>!available(S,x.id)||(!sandboxFlag(S,'allEquipment')&&PARTS[x.id].ctrl&&REGIONS[S.company.region].ctrl>=1&&PARTS[x.id].tf>2400)))errors.push('Peça faltante ainda não disponível no mercado.');
  if(auto&&missing.some(x=>stockOf(S,x.id,'global')<x.missing))errors.push('Estoque do fornecedor insuficiente para as peças faltantes.');
  return {errors,parts,missing,auto,extra,ok:!errors.length&&(auto?can(S,extra):!missing.length),watts:errors.length?0:serverWatts({parts:P}),value:sum(parts,x=>partPrice(S,x.id,'global')*x.qty)};
}
export function assemble(S, P, name) {
  const q=assemblyQuote(S,P); if(q.errors.length)return no(q.errors[0]);
  if(q.missing.length&&!q.auto){const x=q.missing[0];return no(`Falta no estoque: ${x.missing}× ${PARTS[x.id].n}.`);}
  if(q.auto&&!can(S,q.extra))return no('Caixa insuficiente para comprar as peças faltantes.');
  if(q.auto&&q.extra){post(S,'hardware',-q.extra);for(const x of q.missing)S.sold[x.id+'global']=(S.sold[x.id+'global']||0)+x.missing;}
  const list = kitParts({ parts: P });
  let used = 0; for (const [id, q] of list) used += take(S, id, q);
  const v = { id: uid(S, 'v'), name: name || `SRV-${String(S.nextId).padStart(3, '0')}`, parts: JSON.parse(JSON.stringify(P)), hp: used ? rr(S, 62, 82) : 100, warr: used ? 0 : S.hour + 365 * 24, state: 'ok', on: true, role: 'inf', model: null, bits: 8, util: 0, temp: 24, thr: 1, mod: null };
  S.stock.push(v); emit('sfx', 'build'); return yes(`${v.name} montado. Instale-o em uma bancada ou rack.`, { server: v });
}
function installSlot(S,st,v,mid,assigned=st.servers){
  if(st.building)return {why:'A instalação ainda está em obra.'};
  if(checkBuild(v.parts).length)return {why:'Configuração de hardware inválida.'};
  const L=layout(S,st),kw=serverWatts(v)/1000,slots=mid?[L.byMod[mid]].filter(Boolean):L.slots;
  let why='Não há bancada ou rack livre nesta instalação.';
  for(const s of slots){
    const inn=assigned.filter(x=>x.mod===s.m.id);
    if(inn.length>=s.M.slots)continue;
    if(s.M.small&&kw>1.25){why='Consumo alto demais para uma bancada: use um rack.';continue;}
    if(!s.M.small&&!s.net){why='O rack não tem conexão: instale um switch com porta livre a até 12 células.';continue;}
    if(s.M.liquid&&!s.cdu){why='Rack de alta densidade precisa de um CDU próximo.';continue;}
    if(s.M.kw&&sum(inn,x=>serverWatts(x)/1000)+kw>s.M.kw){why=`Este rack só comporta ${s.M.kw} kW.`;continue;}
    return {slot:s};
  }
  return {why};
}
function commitInstall(S,st,v,s){
  S.stock.splice(S.stock.indexOf(v),1);v.mod=s.m.id;v.fast=s.fast;v.netQuality=s.netQuality;st.servers.push(v);S._host=null;
}
export function install(S,vid,sid,mid){
  const v=S.stock.find(v=>v.id===vid),st=site(S,sid);if(!v||!st)return no('Servidor não encontrado.');
  const {slot,why}=installSlot(S,st,v,mid);if(!slot)return no(why);
  commitInstall(S,st,v,slot);emit('site',st.id);emit('sfx','power');return yes(`${v.name} instalado em ${st.name}.`);
}
export function installPreview(S,ids,sid){
  const st=site(S,sid),done=[],skipped=[],assigned=st?[...st.servers]:[];
  for(const id of new Set(ids)){
    const v=S.stock.find(v=>v.id===id);
    if(!v||!st){skipped.push({id,name:v?.name||id,why:!st?'Instalação não encontrada.':'Não está mais no estoque.'});continue;}
    const {slot,why}=installSlot(S,st,v,null,assigned);
    if(!slot){skipped.push({id,name:v.name,why});continue;}
    done.push({id,name:v.name,mod:slot.m.id});assigned.push({...v,mod:slot.m.id});
  }
  return {done,skipped};
}
export function installBulk(S,ids,sid){
  const p=installPreview(S,ids,sid),st=site(S,sid);
  for(const e of p.done){const v=S.stock.find(v=>v.id===e.id);commitInstall(S,st,v,layout(S,st).byMod[e.mod]);}
  if(p.done.length){emit('site',st.id);emit('sfx','power');}
  return {ok:!!p.done.length,...p,msg:`${p.done.length} instalado(s); ${p.skipped.length} não instalado(s).`+(p.skipped.length?' '+p.skipped[0].why:'')};
}
export function implantar(S,kid,sid,max=999){
  const K=KITS.find(k=>k.id===kid),st=site(S,sid);if(!K||!st||st.building)return no('Escolha um kit e uma instalação pronta.');
  let n=0,motivo='';
  for(;n<max;n++){
    const p=installSlot(S,st,{parts:K.parts});if(!p.slot){motivo=p.why;break;}
    const a=assemble(S,K.parts);if(!a.ok){motivo=a.msg;break;}
    commitInstall(S,st,a.server,p.slot);
  }
  if(n){emit('site',st.id);emit('sfx','power');}
  return n?yes(`${n} servidor(es) instalados em ${st.name}.`+(motivo?' Parou porque: '+motivo:'')):no(motivo||'Nada a instalar.');
}
export const SERVER_ROLES={inf:'Inferência',treino:'Treino',aluguel:'Aluguel'};
export function changeServerRoles(S,ids,role){
  if(!Object.hasOwn(SERVER_ROLES,role))return no('Função inválida.');
  const all=S.sites.flatMap(st=>st.servers),changed=[],skipped=[];
  for(const id of new Set(ids)){const v=all.find(v=>v.id===id);if(!v){skipped.push(id);continue;}if(v.role===role)continue;v.role=role;changed.push(id);}
  if(changed.length)S._host=null;
  return {ok:!!changed.length,changed,skipped,msg:`${changed.length} função(ões) alterada(s); ${skipped.length} servidor(es) não encontrado(s). Modelos anteriores preservados.`};
}
export function uninstall(S, st, vid) { const i = st.servers.findIndex(v => v.id === vid); if (i < 0) return no('Servidor não encontrado.'); const v = st.servers.splice(i, 1)[0]; v.mod = null; S.stock.push(v); S._host = null; emit('site', st.id); return yes('Servidor retirado.'); }
export function disassemble(S, vid) { const i = S.stock.findIndex(v => v.id === vid); if (i < 0) return no('Retire o servidor do rack antes.'); const v = S.stock.splice(i, 1)[0]; for (const [id, q] of kitParts(v)) give(S, id, q, v.hp < 95); return yes('Peças devolvidas ao estoque.'); }
export const resale = (S, id, used) => partPrice(S, id, 'usado') * (used ? .55 : .75);
export function sellPart(S, id, used, qty) { const i = S.inventory.find(x => x.part === id && !!x.used === !!used); if (!i) return no('Sem estoque.'); qty = Math.min(qty, i.qty); const v = resale(S, id, used) * qty; i.qty -= qty; S.inventory = S.inventory.filter(x => x.qty > 0); post(S, 'revenda', v); return yes(`Vendido por US$ ${Math.round(v)}.`); }
export function setServer(S, v, o) { if(o.model&&o.model!==v.model){const bad=marketRefError(S,o.model);if(bad)return no(bad);} Object.assign(v, o); S._host = null; return yes('Configuração aplicada.'); }
export function repairNow(S, v) { const c = Math.round(sum(kitParts(v), ([id, q]) => partPrice(S, id, 'regional') * q) * .05 + 60); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'manutencao', -c); v.state = 'ok'; v.rep = 0; v.hp = Math.max(v.hp, 88); return yes('Assistência externa concluiu o reparo.'); }

// ---------- nuvem
export function rent(S, gpu, n, reserved) {
  n = Math.floor(n); const c = CLOUD.find(x => x.gpu === gpu); if (!Number.isSafeInteger(n)||!(n > 0)||n>SANDBOX_ORDER_LIMIT || !c) return no('Quantidade inválida.'); if (!cloudAvailable(S,c)) return no('Ainda não ofertada.');
  if (!reserved && cloudQuota(S, gpu) < n) return no(`Cota disponível na nuvem agora: ${cloudQuota(S, gpu)} GPUs.`);
  S.cloud.push({ id: uid(S, 'c'), gpu, n, role: 'treino', model: null, bits: 8, util: 0, res: reserved ? S.hour + 90 * 24 : 0, price: reserved ? cloudPrice(S, gpu) * .72 : 0 }); S._host = null; return yes(`${n} GPUs alugadas. A cobrança é por hora, usando ou não.`);
}
export function unrent(S, id) { const i = S.cloud.findIndex(c => c.id === id); if (i < 0) return no('Aluguel não encontrado.'); if (S.cloud[i].res > S.hour) return no('Reserva de 90 dias operacionais ainda vigente.'); S.cloud.splice(i, 1); S._host = null; return yes('Aluguel encerrado.'); }

// ---------- física horária
export const ambient = (S, reg) => weatherAt(S, reg).temp;
export function kwhPrice(S, st) {
  const R = REGIONS[st.region], C = ENERGY_CONTRACTS[st.energy.type], h = S.hour % 24, tou = h >= 17 && h < 21 ? 1.35 : h < 6 ? .8 : 1;
  if (C.vol === 0) return st.energy.price * inflation(S);
  const mk = R.kwh * idx(S, 'energia', st.region) * S.diff.cost * tou * inflation(S) * (porteDe(st)?.tar || 1);
  return C.vol === 1 ? mk : R.kwh * C.mult * (1 + (idx(S, 'energia', st.region) - 1) * C.vol) * S.diff.cost * inflation(S);
}
export function setEnergy(S, st, type) {
  if (st.energy.until > S.hour) return no(`Contrato atual vigente por mais ${Math.ceil((st.energy.until - S.hour) / 720)} meses. Rescindir exige esperar o término.`);
  const C = ENERGY_CONTRACTS[type]; st.energy = { type, price: REGIONS[st.region].kwh * C.mult * (1 + (idx(S, 'energia', st.region) - 1) * .85) * S.diff.cost, until: C.months ? S.hour + C.months * 730 : 0 }; return yes(`${C.n} contratado.`);
}

export function finishSandboxConstruction(S){
 if(!sandboxFlag(S,'instantConstruction'))return;
 for(const st of S.sites){
  let changed=false;
  if(st.building>0){st.building=0;changed=true;note(S,'bom',st.name+': obra concluída.','construir');}
  for(const m of st.mods)if(m.wait>0){m.wait=0;changed=true;note(S,'bom',MODULES[m.t].n+' energizado em '+st.name+'.','construir');}
  tocarObra(S,st,true);
  if(st.agua?.obra){st.agua.fonte=st.agua.obra.k;st.agua.obra=null;changed=true;}
  if(changed){st._l=null;emit('site',st.id);}
 }
}
export function tickInfra(S, infraPower) {
  advanceDeliveries(S);
  let IT = 0, TOT = 0, WAT = 0, CO2 = 0;
  for (const st of S.sites) {
    if (st.building > 0) { if (--st.building <= 0) { note(S, 'bom', `${st.name}: obra concluída.`, 'construir'); emit('site', st.id); } continue; }
    for (const m of st.mods) if (m.wait > 0 && --m.wait <= 0) { st._l = null; note(S, 'bom', `${MODULES[m.t].n} energizado em ${st.name}.`); emit('site', st.id); }
    tocarObra(S, st); const L = layout(S, st), R = REGIONS[st.region], weather = weatherAt(S, st.region), light = dayLight(S, st.region), amb = weather.temp, q = st.live;
    // queda de energia
    if (q.out > 0) q.out--; else if (rnd(S) < .00022 * (R.link < .7 ? 1.7 : 1) * S.diff.risk * (idx(S, 'energia', st.region) > 1.35 ? 2 : 1) * idx(S, 'risco', st.region) * (amb > 36 ? (S.protec?.clima ? 1.3 : 2.4) : 1)) { q.out = Math.ceil(rr(S, 1, 9)); q.outN = 0; note(S, 'alerta', `Queda de energia em ${st.name}.`, 'construir'); emit('sfx', 'alarm'); }
    strikeLightning(S, st, weather);
    // potência de TI
    let it = 0, air = 0, liq = 0;
    for (const v of st.servers) {
      const s = L.byMod[v.mod]; v.off = false; v.fast = s?.fast; v.netQuality=s?.netQuality;
      if(q.secUntil>S.hour){v.off=true;v.kw=0;continue;}
      if (!s || (!s.M.small && !s.net) || (s.M.liquid && !s.cdu)) { v.off = true; v.kw = 0; continue; }
      if (v.state !== 'ok' || !v.on || q.hot) { v.kw = 0; continue; }
      if (v.role === 'treino') v.util = (S.trainings.some(t => t.status === 'rodando' && t.where !== 'cloud')||S.models.some(m=>m.job||m.continuous?.on&&m.continuous.total>0&&S.hour>=m.continuous.next&&m.continuous.where!=='cloud')) ? .97 : .02;
      else if (v.role === 'aluguel') v.util = S.stat.gpuOcc || 0;
      v.kw = serverWatts(v) / 1000 * (.18 + .82 * v.util); it += v.kw; if (s.M.liquid) { liq += v.kw * .85; air += v.kw * .15; } else air += v.kw;
    }
    const base = L.pw + (st.type === 'escritorio' ? .4 + L.desks * .12 : 1.2);
    let powered = true, gen = 0;
    if (q.out > 0) { const need = it * 1.25 + base; q.outN = (q.outN || 0) + 1; if (L.gen >= need) gen = need; else if (!(L.ups >= it && q.outN <= 1)) powered = false; if (!powered) { for (const v of st.servers) v.off = true; it = air = liq = 0; } }
    // calor: usa primeiro os equipamentos mais eficientes
    const passive = st.w * st.h * .035 * clamp((34 - amb) / 14, .1, 1.4); let left = Math.max(0, air + base * .6 - passive), cel = 0, evap = 0, wd = 0, capA = passive;
    const ctl = has(S, 'controle') ? .82 : 1, re = (has(S, 'agua') ? .45 : 1) * (1 - Math.min(.6, L.reuso)) * Math.pow(.88, Math.min(3, st.waterEff || 0)), ag = disponivel(S, st, L); let resta = ag.rede + ag.tanque, seco = 0;
    for (const c of L.air) { const M = c.M, k = M.dry ? clamp((38 - amb) / 18, .08, 1.25) : M.evap ? 1 : clamp(1.15 - (amb - 22) * .012, .6, 1.2); let cap = M.cool * k * (powered ? 1 : 0) * (M.evap ? 1 : Math.min(1, idx(S, 'ar', st.region))); if (M.evap) { const lim = resta * 1000 / (M.wd * re); if (lim < cap) { if (lim < left) seco = 1; cap = lim; } } capA += cap; const use = Math.min(left, cap); c.use = use / M.cool; left -= use; cel += use / (M.cop * (M.dry ? clamp(k, .4, 1.2) : k)) * ctl; if (M.evap) { evap += use * M.evap * re; wd += use * M.wd * re; resta = Math.max(0, resta - use * M.wd * re / 1000); } }
    let lq = liq; for (const c of L.liq) { const use = Math.min(lq, c.M.cool); c.use = use / c.M.cool; lq -= use; cel += use / c.M.cop * ctl; evap += use * c.M.evap; wd += use * c.M.wd; } left += Math.max(0, lq);
    const tgt = left > 0 ? 24 + left / (st.w * st.h * .004 + .2) : 23; q.room += (Math.min(75, tgt) - q.room) * (tgt > q.room ? .22 : .4);
    q.cool = capA; q.heat = air + liq;
    if (q.hot) { if (q.room < 30) { q.hot = 0; note(S, 'info', `${st.name}: temperatura normalizada, servidores religados.`); } }
    else if (q.room > 46) { q.hot = 1; note(S, 'alerta', `${st.name} passou de 46 °C: desligamento de proteção.`, 'construir'); emit('sfx', 'alarm'); S.stat.overheats++; if (!L.fire && rnd(S) < .25) { const v = st.servers[0]; if (v) { v.state = 'falha'; v.hp = 20; note(S, 'ruim', 'Princípio de incêndio danificou um servidor. Proteção contra incêndio teria contido.'); } } }
    if (seco && !q.seco) note(S, 'alerta', `${st.name}: falta água para as torres. A refrigeração opera limitada.`, 'construir'); q.seco = seco;
    const agua = usar(S, st, L, wd / 1000, ag); cel += agua.kw;
    let thr = q.room > 32 ? clamp(1 - (q.room - 32) * .055, .3, 1) : 1;
    if (st.ceder > S.hour) thr *= .7; // resposta da demanda combinada com o operador
    // limite elétrico
    let tot = powered ? it + cel + base + it * (L.ups ? .04 : .02) : 0; q.over = tot > L.kw; if (q.over) { thr *= L.kw / tot; tot = L.kw; if (!q.warnO) { q.warnO = 1; note(S, 'alerta', `${st.name}: demanda acima da potência disponível. Servidores limitados.`, 'construir'); } } else q.warnO = 0;
    for (const v of st.servers) { v.thr = thr; const tt = v.off || !v.on || v.state !== 'ok' ? q.room : q.room + 14 + 34 * v.util * (L.byMod[v.mod]?.M.liquid ? .55 : 1); v.temp += (tt - v.temp) * .5; }
    // solar e baterias
    const h = light.hour, sun = L.solar * R.sun * Math.min(1.1, idx(S, 'sol', st.region)) * light.sun * (1 - .70 * weather.cloud); let grid = Math.max(0, tot - sun - gen); q.sun = Math.min(sun, tot);
    if (L.batt && powered && !q.out) { const cap = L.batt; if (h < 6 && q.bat < cap) { const k = Math.min(cap - q.bat, cap / 5); q.bat += k; grid += k * 1.08; } else if (h >= 17 && h < 21 && q.bat > 0) { const k = Math.min(q.bat, cap / 4, grid); q.bat -= k; grid -= k; } }
    const price = kwhPrice(S, st), C = ENERGY_CONTRACTS[st.energy.type];
    if (q.out > 0) grid = 0; post(S, 'energia', -(grid * price + gen * .42));
    const wdm = agua.cap, cm = evap / 1000; q.wue = it > .05 ? evap / it : 0;
    const co2 = grid * R.co2 * (1 - C.green) + gen * 750; // g
    if (L.heatrec && q.heat > 5) { const k = Math.min(L.heatrec, q.heat * .6) * (amb < 16 ? 1 : .25); post(S, 'calor', k * .022); q.rec = k; } else q.rec = 0;
    q.it = it; q.tot = tot; q.pue = it > .05 ? tot / it : 0; q.thr = thr; q.price = price; q.amb = amb; q.powered = powered; q.gen = gen;
    q.dW += wdm; q.dC += cm; q.dE += grid; q.dI += it; q.dT += tot; q.dG += co2; q.peak = Math.max(q.peak, tot);
    IT += it; TOT += tot; WAT += cm; CO2 += co2;
    // desgaste e falhas
    for (const v of st.servers) {
      if (v.state === 'ok' && v.on && !v.off) {
        v.hp -= (.0011 + .0019 * v.util) * (v.temp > 78 ? 2.6 : 1) * (1.15 - Math.min(.5, infraPower * .1));
        const p = (.000035 + Math.pow(1 - v.hp / 100, 3) * .003) * (S.specBonus.fail || 1) * S.diff.risk * (has(S, 'prevent') ? .5 : 1) * (v.temp > 78 ? 2 : 1);
        if (rnd(S) < p) { v.state = 'falha'; v.rep = 24; S.stat.failures++; S._host = null; note(S, 'ruim', `${v.name} falhou em ${st.name}. ${v.warr > S.hour ? 'Garantia cobre as peças.' : 'Reparo por sua conta.'}`, 'hardware'); emit('sfx', 'fail'); }
      } else if (v.state === 'falha') {
        v.rep -= (.25 + infraPower) * (L.noc ? 2 : 1);
        if (v.rep <= 0) { v.state = 'ok'; v.hp = Math.max(v.hp, 80); S._host = null; if (v.warr < S.hour) post(S, 'manutencao', -sum(kitParts(v), ([id, n]) => partPrice(S, id, 'usado') * n) * .04); note(S, 'bom', `${v.name} reparado.`); }
      }
    }
  }
  for (const c of S.cloud) {
    const p = S._cp?.[c.gpu] ?? 0; post(S, 'nuvem', -(c.price || p) * c.n);
    if (c.res && c.res <= S.hour) { c.res = 0; c.price = 0; note(S, 'info', 'Reserva de nuvem terminou: agora vale o preço à vista.'); }
    if (c.role === 'treino') c.util = (S.trainings.some(t => t.status === 'rodando' && t.where !== 'own')||S.models.some(m=>m.job||m.continuous?.on&&m.continuous.total>0&&S.hour>=m.continuous.next&&m.continuous.where!=='own')) ? .97 : 0;
  }
  S.stat.kwIT = IT; S.stat.kwTot = TOT; S.stat.waterH = WAT; S.stat.co2H = CO2;
}
export function dailyInfra(S) {
  for (const k in S.sold) { S.sold[k] = Math.floor(S.sold[k] * .9); if (!S.sold[k]) delete S.sold[k]; }
  let dT = 0, dI = 0, hot = 0;
  for (const st of S.sites) {
    if (st.building) continue; const q = st.live, T = tipoDe(st); dT += q.dT; dI += q.dI; if (q.room > 34) hot = 1;
    st.hist.push([day(S), +(q.dE).toFixed(1), +(q.dW).toFixed(2), +(q.dC).toFixed(2), +(q.dI ? q.dT / q.dI : 0).toFixed(3), +q.room.toFixed(1), +(q.dG / 1000).toFixed(1)]); if (st.hist.length > 400) st.hist.shift();
    S.tot.kwh += q.dE; S.tot.wd += q.dW; S.tot.wc += q.dC; S.tot.co2 += q.dG / 1000;
    q.yWue = q.dI > .5 ? q.dC * 1000 / q.dI : 0; q.yIT = q.dI; q.yE = q.dE; q.yW = q.dW; q.yC = q.dC; q.yG = q.dG / 1000; q.dE = q.dW = q.dC = q.dI = q.dT = q.dG = 0;
    post(S, 'predios', -T.rent * REGIONS[st.region].rent * areaPaga(st) / (T.w * T.h) / 30 * inflation(S) * S.diff.cost);
    if (st.energy.until && st.energy.until <= S.hour) { st.energy = { type: 'spot', price: 0, until: 0 }; note(S, 'info', `${st.name}: contrato de energia terminou. Voltou ao mercado à vista.`, 'construir'); }
  }
  S.stat.pueDay = dI > .5 ? dT / dI : 0; const bons = S.sites.filter(s => !s.building && s.live.yIT >= 100 * 24 && s.live.yWue <= .4 && !s.live.seco).length; S.stat.aguaStreak = bons && !hot ? (S.stat.aguaStreak || 0) + 1 : 0;
  S.stat.coolStreak = dI >= 150 * 24 && dT / dI <= 1.45 && !hot ? (S.stat.coolStreak || 0) + 1 : 0;
}

