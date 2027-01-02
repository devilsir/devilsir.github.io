import {sandboxFlag,SANDBOX_ORDER_LIMIT} from './sandbox.js';
// Computação: servidores, memória, capacidade de inferência e de treino.
// As fórmulas são aproximações usadas na prática ("contas de guardanapo"); ver docs/FORMULAS.md.
import { PARTS, CLOUD } from '../data/hardware.js';
import { MODEL, LIC, DK } from '../data/models.js';
import { has, now, idx, clamp, sum } from './core.js';
import { layout } from './infra.js';

export const BITS = { 16: '16 bits', 8: '8 bits', 4: '4 bits' };

// Referência de modelo: "mkt:<id>" (catálogo) ou "own:<id>" (seu)
export function getModel(S, ref) {
  if (!ref) return null; const [k, id] = ref.split(':');
  if (k === 'mkt') { const m = MODEL[id]; return m && { ref, own: false, n: m.n, p: m.p, a: m.a, ctx: m.ctx, s: m.s, lic: m.lic, m }; }
  const m = S.models.find(x => x.id === id); return m && { ref, own: true, n: `${m.n} ${m.ver}`, p: m.p, a: m.a, ctx: m.ctx, s: m.s, lic: m.baseLic || 'own', m };
}
export const qBits = b => b >= 16 ? 1 : b === 8 ? .99 : .945; // perda de qualidade por quantização
export const BENCHMARK_GENERAL = ['ling','cod','mat','cie','tra','fac','rob','seg'];
export function overallBenchmark(scores) {
  const vals=BENCHMARK_GENERAL.map(k=>scores[k]).filter(v=>Number.isFinite(v)&&v>0);
  return vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;
}
export const avgScore = s => { const v = DK.map(k => s[k]).filter(x => x > 0); return v.length ? sum(v) / v.length : 0; };

export function gpuLot(S, u) { // u: servidor próprio ou aluguel → {g, n}
  if (u.gpu) return { g: PARTS[u.gpu], n: u.n };
  return { g: PARTS[u.parts.gpu[0]], n: u.parts.gpu[1] };
}
export const serverRam = u => u.parts ? PARTS[u.parts.ram[0]].gb * u.parts.ram[1] : 9999;
export function serverWatts(u) { // potência máxima na tomada, incluindo perda da fonte
  const P = u.parts, w = PARTS[P.gpu[0]].w * P.gpu[1] + PARTS[P.cpu].w + PARTS[P.ram[0]].w * P.ram[1] + PARTS[P.ssd[0]].w * P.ssd[1] + PARTS[P.board].w;
  return w / PARTS[P.psu].eff;
}

/** Capacidade de inferência. gb: memória de pesos · kv: cache por mil tokens de contexto */
export function inferCap(S, { g, n, p, a, bits = 16, ctx = 4, batchTech = has(S, 'lote'), attn = has(S, 'atencao'), ram = 9999 }) {
  const mem = g.vram * n, w = p * bits / 8 * 1.06, kv1k = .24 * Math.pow(Math.max(.5, a === p ? p : a * 1.6) / 8, .42) * (attn ? .55 : 1);
  const free = mem * .94 - w, seq = kv1k * ctx;
  const out = { mem, w, kv: seq, free, need: (w + seq) / .94, fits: free >= seq, tps: 0, single: 0, batch: 0, lim: 'memória' };
  if (!out.fits) return out;
  const link = n > 1 && w > g.vram ? (g.link >= 600 ? .92 : g.link >= 60 ? .75 : .55) : 1; // modelo dividido entre GPUs
  const maxB = (batchTech ? 48 : 6) * n, batch = clamp(Math.floor(free / seq), 1, maxB);
  const bwOne = g.bw * n * .6 * link / (a * bits / 8);                 // tokens/s lendo os pesos ativos uma vez por token
  const byBw = bwOne * Math.pow(batch, .92), byTf = g.tf * n * 1e12 * .3 * link * (bits <= 8 ? 1.25 : 1) / (2 * a * 1e9);
  let tps = Math.min(byBw, byTf); if (ram < mem * .4) tps *= .85;
  out.tps = tps; out.batch = batch; out.single = Math.min(bwOne / n * Math.max(1, Math.min(n, w > g.vram ? n : 1)), tps);
  out.lim = byBw < byTf ? (batch >= maxB ? 'lote máximo' : 'memória e banda') : 'cálculo';
  return out;
}

export const units = S => { const a = []; for (const s of S.sites) for (const v of s.servers) a.push(v); for (const c of S.cloud) a.push(c); return a; };
export const usable = u => u.gpu ? true : u.state === 'ok' && u.on && u.mod && !u.off;

/** Capacidade por modelo hospedado, em milhões de tokens equivalentes de saída por hora */
export function hosting(S) {
  if (S._host && S._hostH === S.hour) return S._host;
  const H = {};
  for (const u of units(S)) if (u.role === 'inf' && u.model) (H[u.model] ||= { ref: u.model, us: [], cap: 0, single: 0, bits: 16, fits: false }).us.push(u);
  for (const ref in H) {
    const h = H[ref], m = getModel(S, ref); if (!m?.p) continue; const pool = [];
    for (const u of h.us) {
      u.cap = 0; u.why = ''; if (!usable(u)) { u.why = 'parado'; continue; }
      const { g, n } = gpuLot(S, u), bits = u.bits || 8, c = memo(S, g, n, m, bits, serverRam(u));
      h.bits = Math.min(h.bits, bits);
      if (c.fits) { const t = c.tps * (u.thr ?? 1) * 3600 / 1e6; u.cap = t; u.why = c.lim; h.cap += t; h.single = Math.max(h.single, c.single); h.fits = true; } else pool.push([u, g, n, bits]);
    }
    if (pool.length > 1) { // modelo maior que um servidor: soma a memória pela rede, com perda
      const [, g, , bits] = pool[0], n = sum(pool, x => x[2] * x[1].vram / g.vram), c = memo(S, g, Math.floor(n), m, bits, 9999), net = has(S, 'redes_ia') ? .8 : .45;
      if (c.fits) { const t = c.tps * net * 3600 / 1e6; h.cap += t; h.single = Math.max(h.single, c.single * net); h.fits = true; for (const x of pool) { x[0].cap = t / pool.length; x[0].why = 'dividido em rede'; } }
      else for (const x of pool) x[0].why = `faltam ${Math.ceil(c.need - c.mem)} GB de VRAM`;
    } else if (pool[0]) { const x = pool[0], c = memo(S, x[1], x[2], m, x[3], 9999); x[0].why = `faltam ${Math.ceil(c.need - c.mem)} GB de VRAM`; }
  }
  S._host = H; S._hostH = S.hour; return H;
}
const mc = new Map();
function memo(S, g, n, m, bits, ram) {
  const k = [g.n, n, m.p, m.a, bits, ram, has(S, 'lote'), has(S, 'atencao')].join('|'); let c = mc.get(k);
  if (!c) { if (mc.size > 800) mc.clear(); mc.set(k, c = inferCap(S, { g, n, p: m.p, a: m.a, bits, ram })); } return c;
}

/** Conjunto de treino: FLOP/s úteis, memória total e perdas */
export function trainPool(S, where = 'all') {
  let raw=0,vram=0,n=0,nodes=0,slow=1,watts=0,unmanaged=0,slowNodes=0,fastNodes=0,weakest=[];
  const local=new Map();
  for(const st of S.sites)if(st.servers.length){
    const slots=layout(S,st).byMod;
    for(const u of st.servers)local.set(u,{slot:slots[u.mod],site:st});
  }
  const parallel=has(S,'paralelo'),lan=has(S,'rede_local'),collective=has(S,'coletivas'),compression=has(S,'compressao_grad'),fabric=has(S,'fabric_ia');
  for(const u of units(S)){
    if(u.role!=='treino'||!usable(u)||(where==='own'&&u.gpu)||(where==='cloud'&&!u.gpu))continue;
    const entry=local.get(u),slot=entry?.slot;
    if(slot&&!slot.net)continue;
    const {g,n:k}=gpuLot(S,u);let f=g.tf*k*1e12*(u.thr??1);
    if(!u.gpu&&serverRam(u)<g.vram*k*.4)f*=.8;
    if(k>1&&g.link<100)f*=compression?.86:.72;
    let quality=u.gpu?1:slot?.netQuality??u.netQuality??(u.fast?1:.4);
    if(quality<.5){unmanaged++;if(lan)quality=.55;}
    if(quality<.99)slowNodes++;else fastNodes++;
    if(parallel)quality+=.3666666667*(1-quality);
    if(compression)quality+=.25*(1-quality);
    if(quality<slow-1e-8){slow=quality;weakest=[];}
    if(Math.abs(quality-slow)<1e-8&&quality<.99)weakest.push({name:u.name||u.id,site:entry?.site?.name||'',quality});
    raw+=f;vram+=g.vram*k;n+=k;nodes++;watts+=g.w*k;
  }
  const exponent=fabric?.008:collective?.018:parallel?.035:.16;
  const scale=nodes<=1?1:Math.pow(nodes,-exponent),comm=nodes<=1?1:scale*slow;
  return {raw,vram,n,nodes,comm,watts,eff:raw*.35*comm,network:{unmanaged,slowNodes,fastNodes,weakest,scale,link:slow}};
}
/** Memória para treinar (GB): ~16 bytes/parâmetro em precisão mista com Adam; LoRA congela a maior parte */
export function trainMem(p, prec, mode = 'full', batchK = 512) {
  const per = mode === 'lora' ? 2.6 : prec === 'fp32' ? 20 : 16;
  return p * per * (1 + Math.min(.35, batchK / 8192));
}

export function preTrainMem(sp,prec,batch){
 const base=trainMem(sp.p,prec,'full',batch);
 return base*(1+(sp.contextVersion?Math.min(.2,Math.max(0,Math.log2(sp.ctx/4))*.025):0));
}

export const cloudPrice = (S, gpu) => { const c = CLOUD.find(x => x.gpu === gpu); return c.price * Math.pow(idx(S, 'chips'), 1.1) * Math.pow(.86, Math.max(0, (now(S) - Date.parse(c.from)) / 31536e6)); };
export const cloudQuota = (S, gpu) => sandboxFlag(S,'unlimitedStock')?SANDBOX_ORDER_LIMIT:Math.max(0, Math.round((PARTS[gpu].cls === 'datacenter' ? 48 : 96) * Math.pow(idx(S, 'chips'), -2.4) * (1 + S.hour / 5000)) - sum(S.cloud.filter(c => c.gpu === gpu && !c.res), c => c.n));
export const canHost = m => m.own ? true : !!(m.p && LIC[m.lic].host);
