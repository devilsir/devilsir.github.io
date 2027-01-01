// Laboratório: dados → arquitetura → treinamento → pós-treino → avaliação → publicação.
// O modelo de desempenho é uma lei de escala SIMPLIFICADA (estilo Chinchilla) e não reproduz números reais.
import { DK, DOM, LIC } from '../data/models.js';
import { rnd, rr, uid, post, can, no, yes, note, emit, has, clamp, sum, sig, inflation, frontier, now, day, idx } from './core.js';
import { trainPool, trainMem, getModel, avgScore, cloudPrice } from './compute.js';
import { deptPower } from './work.js';

// ---------- dados
export const SOURCES = {
  web:      { n: 'Raspagem da web pública', tok: 60, cost: 3500, q: .45, dup: .32, div: .85, lic: 'incerto', risk: .55, pii: .35, contam: .3, mix: { ling: .45, cod: .15, fac: .15, tra: .15, cie: .1 }, d: 'Enorme e barata, porém repetitiva, com dados pessoais e direitos incertos.' },
  livros:   { n: 'Acervo licenciado de livros e artigos', tok: 8, cost: 52000, q: .9, dup: .05, div: .6, lic: 'licenciado', risk: 0, pii: .02, contam: .05, mix: { ling: .4, cie: .3, fac: .2, mat: .1 }, d: 'Alta qualidade com autorização e remuneração.' },
  codigo:   { n: 'Repositórios de código com licença permissiva', tok: 12, cost: 9000, q: .7, dup: .25, div: .5, lic: 'permissiva', risk: .08, pii: .05, contam: .2, mix: { cod: .85, mat: .1, ling: .05 }, d: 'Bom para programação; respeite as atribuições.' },
  ciencia:  { n: 'Artigos científicos de acesso aberto', tok: 4, cost: 7000, q: .85, dup: .06, div: .45, lic: 'aberta', risk: .02, pii: .01, contam: .12, mix: { cie: .6, mat: .3, fac: .1 }, d: 'Ciência e matemática com licenças abertas.' },
  paralelo: { n: 'Corpus paralelo de tradução', tok: 3, cost: 11000, q: .8, dup: .1, div: .5, lic: 'licenciado', risk: 0, pii: .02, contam: .05, mix: { tra: .9, ling: .1 }, d: 'Pares de frases em vários idiomas.' },
  imagens:  { n: 'Imagens com legendas autorizadas', tok: 10, cost: 70000, q: .75, dup: .12, div: .7, lic: 'licenciado', risk: .05, pii: .1, contam: .1, mix: { vis: .9, ling: .1 }, need: 'visao', d: 'Pares imagem-texto para visão.' },
  falas:    { n: 'Gravações de voz com consentimento', tok: 6, cost: 80000, q: .8, dup: .05, div: .6, lic: 'consentido', risk: 0, pii: .2, contam: .02, mix: { aud: .9, ling: .1 }, need: 'audio', d: 'Áudio com consentimento explícito de quem fala.' },
  video:    { n: 'Vídeos licenciados de criadores', tok: 18, cost: 260000, q: .75, dup: .1, div: .65, lic: 'licenciado', risk: .03, pii: .1, contam: .02, mix: { vid: .8, vis: .15, aud: .05 }, need: 'video', d: 'Criadores remunerados por obra usada.' },
  midiaweb: { n: 'Mídia raspada sem autorização', tok: 30, cost: 9000, q: .55, dup: .3, div: .8, lic: 'sem autorização', risk: .9, pii: .3, contam: .05, mix: { vis: .5, vid: .3, aud: .2 }, need: 'visao', d: 'Barata e juridicamente arriscada; criadores contestam.' },
  humanos:  { n: 'Demonstrações escritas por especialistas', tok: .25, cost: 30000, q: .97, dup: .01, div: .5, lic: 'próprio', risk: 0, pii: .01, contam: 0, mix: { fac: .3, seg: .3, ling: .2, cod: .2 }, post: 1, d: 'Poucos tokens, excelentes para ajuste supervisionado.' },
  sintetico:{ n: 'Dados sintéticos dos seus modelos', tok: 6, cost: 0, q: .62, dup: .18, div: .3, lic: 'próprio', risk: 0, pii: 0, contam: .15, mix: null, need: 'sintetico', synth: 1, d: 'Gerados por um modelo seu. Diversidade baixa; abuso degrada o modelo.' },
};
export function buyData(S, src, scale = 1) {
  const D = SOURCES[src]; if (!D) return no('Fonte inválida.'); if (D.need && !has(S, D.need)) return no('Requer pesquisa antes.'); scale = clamp(+scale || 1, .25, 20);
  let mix = D.mix, q = D.q;
  if (D.synth) { const m = S.models.filter(x => x.published).sort((a, b) => avgScore(b.s) - avgScore(a.s))[0]; if (!m) return no('Publique um modelo próprio para gerar dados sintéticos.'); mix = Object.fromEntries(DK.filter(k => m.s[k] > 0).map(k => [k, 1 / DK.filter(k => m.s[k] > 0).length])); q = clamp(avgScore(m.s) / 100, .3, .8); }
  const c = Math.round((D.cost || 1500 * scale) * scale * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.');
  post(S, 'dados', -c); const d = { id: uid(S, 'd'), n: `${D.n}${scale !== 1 ? ` ×${scale}` : ''}`, src, tok: +(D.tok * scale).toFixed(2), q, dup: D.dup, div: D.div, lic: D.lic, risk: D.risk, pii: D.pii, contam: D.contam, mix, work: 0, human: D.post ? 1 : 0, synth: D.synth || 0, clean: 0 };
  S.datasets.push(d); if (D.risk > .5) S.rep.transp = Math.max(0, S.rep.transp - 1);
  return yes(`Conjunto adquirido: ${d.tok} bilhões de tokens.`);
}
/** Limpeza: remove duplicatas e dados pessoais, melhora a qualidade, perde volume */
export function clean(S, id, level) {
  const d = S.datasets.find(x => x.id === id); if (!d) return no('Conjunto inexistente.'); if (d.work) return no('Já está sendo processado.');
  const c = Math.round(d.tok * (level === 'forte' ? 900 : 380) * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.');
  post(S, 'dados', -c); d.work = level === 'forte' ? 2 : 1; d.wleft = (level === 'forte' ? 9 : 4) * Math.max(1, Math.sqrt(d.tok) / 3); return yes('Processamento iniciado. A equipe de Dados e modelos acelera.');
}
export function dailyData(S) {
  const pw = 1 + deptPower(S, 'modelos', 'dad') + sum(S.sites.filter(s => !s.building), s => s.mods.filter(m => m.t === 'anotacao').length) * .8;
  for (const d of S.datasets) if (d.work) { d.wleft -= pw; if (d.wleft <= 0) {
    const f = d.work === 2, dd = has(S, 'dedup') ? (f ? .88 : .6) : (f ? .55 : .3); d.tok = +(d.tok * (1 - d.dup * dd) * (f ? .92 : .97)).toFixed(2); d.dup *= 1 - dd; d.pii *= f ? .1 : .45; d.q = Math.min(.98, d.q + (f ? .14 : .06)); if (has(S, 'contam')) d.contam *= .15; d.clean = Math.max(d.clean, d.work); d.work = 0;
    note(S, 'bom', `${d.n}: limpeza concluída (${d.tok} bi tokens restantes).`, 'laboratorio'); } }
}
export const dropData = (S, id) => { S.datasets = S.datasets.filter(d => d.id !== id); return yes('Conjunto descartado.'); };

// ---------- definição do projeto e arquitetura
export const ARCH = {
  denso: { n: 'Transformer denso', d: 'Todos os parâmetros são usados em cada token.' },
  moe: { n: 'Mistura de especialistas (MoE)', d: 'Poucos especialistas ativos por token: cálculo menor, memória igual ao total.', need: 'moe' },
  multimodal: { n: 'Multimodal', d: 'Codificadores de imagem e/ou áudio ligados ao Transformer.', need: 'visao' },
  especialista: { n: 'Pequeno especializado', d: 'Foco em poucos domínios: menos generalidade, mais acerto onde importa.' },
};
export const PURPOSE = {
  geral: { n: 'Assistente geral', dom: {} }, codigo: { n: 'Programação', dom: { cod: 1.5, mat: .4 } }, ciencia: { n: 'Ciência e raciocínio', dom: { cie: 1.3, mat: 1, fac: .5 } },
  traducao: { n: 'Tradução', dom: { tra: 1.6, ling: .5 } }, educacao: { n: 'Educação', dom: { fac: 1.2, seg: .8, ling: .5 } }, visao: { n: 'Visão', dom: { vis: 1.6 }, mod: 'vis' }, voz: { n: 'Voz', dom: { aud: 1.6, ling: .3 }, mod: 'aud' }, midia: { n: 'Imagem e vídeo', dom: { vid: 1.6, vis: .6 }, mod: 'vid' },
};
export function planSpec(o) {
  const p = clamp(+o.p || 1, .1, 2000), a = o.arch === 'moe' ? +(p * clamp(+o.act || .15, .03, .5)).toFixed(2) : p, ctx = clamp(Math.round(+o.ctx || 4), 2, 1000);
  return { n: (o.n || 'Modelo').slice(0, 24), p, a, ctx, arch: o.arch || 'denso', purpose: o.purpose || 'geral', layers: Math.round(8 + Math.pow(p, .36) * 9), dim: Math.round(256 * Math.pow(p, .33) / 64) * 64, heads: Math.max(4, Math.round(Math.pow(p, .33) * 6)), experts: o.arch === 'moe' ? Math.round(1 / clamp(+o.act || .15, .03, .5)) * 2 : 1 };
}
/** FLOPs de treino ≈ 6 × parâmetros ativos × tokens */
export const flops = (a, tokB, epochs = 1) => 6 * a * 1e9 * tokB * 1e9 * epochs;

// ---------- treinamento
export function startTraining(S, o) {
  if (S.trainings.some(t => t.status === 'rodando' || t.status === 'pausado')) return no('Já existe um treinamento em andamento. Pause ou cancele antes.');
  const sp = planSpec(o); if (sp.arch !== 'denso' && sp.arch !== 'especialista' && ARCH[sp.arch].need && !has(S, ARCH[sp.arch].need)) return no('Requer pesquisa antes.');
  if (sp.ctx > 32 && !has(S, 'atencao')) return no('Contextos acima de 32 mil tokens exigem Atenção eficiente.');
  const P = PURPOSE[sp.purpose]; if (P.mod === 'vid' && !has(S, 'video')) return no('Requer Geração de mídia.'); if (P.mod === 'vis' && !has(S, 'visao')) return no('Requer Codificador de visão.'); if (P.mod === 'aud' && !has(S, 'audio')) return no('Requer Fala e som.');
  const ds = (o.data || []).map(id => S.datasets.find(d => d.id === id)).filter(d => d && !d.work && !d.human); if (!ds.length) return no('Selecione ao menos um conjunto de dados de pré-treino.');
  const tok = sum(ds, d => d.tok), epochs = clamp(+o.epochs || 1, 1, 8), steps = flops(sp.a, tok, epochs), pool = trainPool(S, o.where || 'all');
  if (!pool.raw) return no('Nenhum servidor ou GPU alugada na função Treino.');
  const prec = o.prec || 'bf16', mem = trainMem(sp.p, prec, 'full', +o.batch || 512); if (mem > pool.vram * .92) return no(`Memória insuficiente: precisa de ~${Math.ceil(mem)} GB de VRAM entre as GPUs de treino; há ${pool.vram} GB. Reduza o modelo ou some GPUs.`);
  const val = clamp(+o.val || .05, .01, .2), t = {
    id: uid(S, 'tr'), sp, data: ds.map(d => d.id), tok, epochs, lr: clamp(+o.lr || 3, .1, 30), batch: +o.batch || 512, prec, val, where: o.where || 'all', ckEvery: clamp(+o.ck || 5, 1, 25), status: 'rodando', done: 0, total: steps, last: 0, ck: 0, loss: [], vloss: [], log: [], hours: 0, cost: 0, kwh: 0, fail: 0,
    mix: mixOf(ds), q: sum(ds, d => d.q * d.tok) / tok, dup: sum(ds, d => d.dup * d.tok) / tok, div: sum(ds, d => d.div * d.tok) / tok, pii: sum(ds, d => d.pii * d.tok) / tok, contam: sum(ds, d => d.contam * d.tok) / tok, risk: Math.max(...ds.map(d => d.risk)), synth: sum(ds, d => (d.synth ? d.tok : 0)) / tok, diverged: 0,
  };
  S.trainings.unshift(t); S.trainings = S.trainings.slice(0, 12); emit('sfx', 'train'); note(S, 'info', `Treinamento de ${sp.n} iniciado: ${(steps / 1e21).toFixed(2)} ZFLOP necessários.`, 'laboratorio');
  return yes('Treinamento iniciado. Acompanhe a perda (loss) de treino e validação.', { t });
}
const mixOf = ds => { const m = {}, T = sum(ds, d => d.tok); for (const d of ds) for (const k in d.mix || {}) m[k] = (m[k] || 0) + d.mix[k] * d.tok / T; return m; };
/** Curvas de perda. Overfitting aparece quando as épocas repetem dados demais ou a taxa de aprendizado é alta */
function lossAt(t, f) {
  const N = t.sp.a * 1e9 * (t.sp.arch === 'moe' ? 1.9 : 1), D = Math.max(1, t.tok * 1e9 * f * t.epochs), qd = .6 + t.q * .6 - t.dup * .5, lrBad = Math.abs(Math.log(t.lr / 3)) * .18;
  const base = 1.69 + 406.4 / Math.pow(N, .34) + 410.7 / Math.pow(D * qd, .28) + lrBad * .4;
  const ep = f * t.epochs, over = Math.max(0, ep - 1.15) * (.09 + t.dup * .4) * (60 / (t.tok + 6)) * Math.min(3, t.sp.a / 7 + .4);
  return { tr: base - over * .7, va: base + over + (t.diverged ? .6 : 0) };
}
export function tickTraining(S) {
  const t = S.trainings.find(x => x.status === 'rodando'); if (!t) return;
  const pool = trainPool(S, t.where); if (!pool.eff) { if (!t.idleW) { t.idleW = 1; note(S, 'alerta', 'Treinamento parado: sem GPUs de treino operando (falha, calor, energia?).', 'laboratorio'); } return; } t.idleW = 0;
  const prec = t.prec === 'fp8' ? 1.55 : t.prec === 'fp32' ? .5 : 1, bs = t.batch < 128 ? .7 : t.batch > 4096 ? .9 : 1, thr = pool.eff * prec * bs * 3600;
  t.done += thr; t.hours++; t.thr = thr / 3600; t.pool = pool;
  // instabilidade: taxa de aprendizado alta demais ou precisão de 8 bits sem cuidado
  const risk = Math.max(0, t.lr - 8) * .0006 + (t.prec === 'fp8' ? (has(S, 'quant8') ? .00006 : .00025) : 0) + (t.batch < 64 ? .0004 : 0);
  if (!t.diverged && rnd(S) < risk) { t.diverged = 1; tlogT(S, t, 'Loss explodiu (divergência). Volte a um checkpoint e reduza a taxa de aprendizado.'); note(S, 'ruim', `${t.sp.n}: a perda explodiu.`, 'laboratorio'); emit('sfx', 'fail'); }
  // falhas de hardware: muitas GPUs → interrupções frequentes; sem checkpoint, perde-se progresso
  if (rnd(S) < pool.n * .00004 * S.diff.risk * (has(S, 'prevent') ? .6 : 1)) { const lost = t.done - t.ck; t.done = t.ck; t.fail++; tlogT(S, t, `Falha de nó: retomado do checkpoint, ${(lost / t.total * 100).toFixed(1)}% de progresso perdido.`); emit('sfx', 'fail'); }
  const f = clamp(t.done / t.total, 0, 1), ck = t.ckEvery / 100; if (Math.floor(f / ck) > Math.floor(t.last / ck) || f >= 1) { t.ck = t.done; t.ckN = (t.ckN || 0) + 1; const L = lossAt(t, f); t.loss.push(+L.tr.toFixed(3)); t.vloss.push(+L.va.toFixed(3)); post(S, 'dados', -t.tok * 4 * ck); }
  t.last = f; if (f >= 1) { t.status = 'concluido'; finishTraining(S, t); }
}
const tlogT = (S, t, x) => { t.log.unshift({ h: S.hour, x }); t.log.length = Math.min(t.log.length, 20); };
export function trainCtl(S, id, a) {
  const t = S.trainings.find(x => x.id === id); if (!t) return no('Treino não encontrado.');
  if (a === 'pausar' && t.status === 'rodando') t.status = 'pausado'; else if (a === 'retomar' && t.status === 'pausado') { if (S.trainings.some(x => x.status === 'rodando')) return no('Outro treino está rodando.'); t.status = 'rodando'; }
  else if (a === 'checkpoint' && t.ck) { t.done = Math.max(0, t.ck - t.total * t.ckEvery / 100); t.diverged = 0; t.lr = Math.min(t.lr, 3); t.loss = t.loss.slice(0, -1); t.vloss = t.vloss.slice(0, -1); tlogT(S, t, 'Voltou ao checkpoint anterior com taxa de aprendizado reduzida.'); }
  else if (a === 'parar') { if (t.done / t.total < .15) return no('Pouco treinado para salvar um modelo.'); t.status = 'concluido'; t.total = t.done; finishTraining(S, t); }
  else if (a === 'cancelar') t.status = 'cancelado'; else return no('Ação indisponível.'); return yes('Feito.');
}
/** Resultado: notas por domínio a partir da perda final, mistura de dados e propósito */
function finishTraining(S, t) {
  const f = clamp(t.done / (flops(t.sp.a, t.tok, t.epochs)), 0, 1), L = lossAt(t, f), gen = clamp(82 - (L.va - 1.9) * 36, 5, 96), P = PURPOSE[t.sp.purpose], spec = t.sp.arch === 'especialista';
  const s = {}; for (const k of DK) {
    const mod = k === 'vis' || k === 'aud' || k === 'vid'; if (mod && !(P.mod === k || (t.sp.arch === 'multimodal' && (k === 'vis' || (k === 'aud' && has(S, 'audio')))) || (P.mod === 'vid' && k === 'vis'))) { s[k] = 0; continue; }
    const d = t.mix[k] || 0, foc = P.dom[k] || 0, cover = clamp(Math.sqrt(d * 6), .25, 1.25);
    s[k] = clamp(gen * (.55 + .45 * cover) + foc * (spec ? 12 : 6) - (spec && !foc ? 14 : 0) - t.synth * 18 + (k === 'seg' ? -12 - t.risk * 4 : 0) + (k === 'fac' ? -8 : 0) - (mod && !d ? 25 : 0), 3, 97);
  }
  const m = { id: uid(S, 'md'), n: t.sp.n, ver: 'v1', sp: t.sp, p: t.sp.p, a: t.sp.a, ctx: t.sp.ctx, base: { ...s }, s, stage: ['pré-treino'], data: t.data, contam: t.contam, pii: t.pii, risk: t.risk, published: false, lic: 'prop', access: [], card: '', users: 0, evals: [], born: S.hour, gen: L.va, trust: 0, vers: [], train: t.id };
  S.models.push(m); S.stat.bestModel = Math.max(S.stat.bestModel || 0, avgScore(s)); emit('sfx', 'success');
  note(S, 'bom', `${m.n} terminou o pré-treinamento. Perda de validação: ${L.va.toFixed(2)}. Avalie antes de publicar.`, 'laboratorio');
}

// ---------- pós-treinamento e otimização
export const POST = {
  sft: { n: 'Ajuste supervisionado (SFT)', d: 'Exemplos de boas respostas ensinam formato e utilidade.', need: null, data: 'humano', eff: { ling: 4, fac: 3, seg: 4, rob: 2 }, cost: 6000 },
  rlhf: { n: 'Preferências humanas', d: 'Avaliadores comparam respostas e o modelo aprende a preferir as melhores.', need: 'rlhf', eff: { seg: 9, fac: 3, ling: 3, rob: 3 }, cost: 18000, staff: 'avaliador' },
  raciocinio: { n: 'Treino para raciocínio', d: 'Melhora problemas de várias etapas; gera mais tokens por resposta.', need: 'raciocinio', eff: { mat: 10, cod: 7, cie: 6 }, cost: 55000, tok: 1.8 },
  lora: { n: 'Fine-tuning com LoRA', d: 'Especializa o modelo em um domínio com pouca memória e pouco dado.', need: 'lora', dom: 1, cost: 4000 },
  full: { n: 'Fine-tuning completo', d: 'Ajusta todos os pesos: melhor, porém caro e sujeito a esquecer outros temas.', need: null, dom: 1, full: 1, cost: 15000 },
  destila: { n: 'Destilação autorizada', d: 'Cria uma versão menor imitando um modelo professor seu ou licenciado.', need: 'destila', cost: 20000 },
  redteam: { n: 'Testes adversariais', d: 'Encontra e corrige falhas antes do lançamento.', need: 'redteam', eff: { seg: 6, rob: 6 }, cost: 12000 },
  interp: { n: 'Correção dirigida por interpretabilidade', d: 'Ataca a pior fraqueza encontrada na avaliação.', need: 'interp', cost: 30000 },
};
export function postTrain(S, mid, kind, o = {}) {
  const m = S.models.find(x => x.id === mid), P = POST[kind]; if (!m || !P) return no('Inválido.'); if (P.need && !has(S, P.need)) return no('Requer pesquisa antes.'); if (m.job) return no('O modelo já está em processamento.');
  const pool = trainPool(S); if (!pool.raw) return no('Precisa de GPUs na função Treino.');
  const mem = trainMem(m.p, 'bf16', kind === 'lora' ? 'lora' : 'full', 256); if (kind !== 'destila' && mem > pool.vram * .92) return no(`Memória insuficiente para esta técnica: ~${Math.ceil(mem)} GB necessários, ${pool.vram} GB disponíveis.${kind === 'full' && has(S, 'lora') ? ' Experimente LoRA.' : ''}`);
  if (kind === 'sft' && !S.datasets.some(d => d.human)) return no('Compre demonstrações de especialistas (dados humanos) antes.');
  if (kind === 'rlhf' && !S.staff.some(p => p.role === 'avaliador' || p.role === 'seguranca')) return no('Contrate avaliadores humanos ou pessoas de segurança.');
  if (P.dom && !DOM[o.dom]) return no('Escolha um domínio.');
  const c = Math.round(P.cost * Math.max(1, Math.sqrt(m.p / 7)) * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'pesquisa', -c);
  m.job = { kind, dom: o.dom, ratio: clamp(+o.ratio || .3, .05, .7), left: Math.round(clamp(40 + m.a * 3 / Math.max(.2, pool.eff / 1e15), 24, 2400) * (kind === 'lora' ? .4 : 1)), tot: 0 }; m.job.tot = m.job.left;
  return yes(`${P.n} iniciado: cerca de ${Math.ceil(m.job.left / 24)} dia(s).`);
}
export function tickPost(S) {
  for (const m of S.models) { if (!m.job) continue; if (!trainPool(S).eff) continue; if (--m.job.left > 0) continue;
    const j = m.job, P = POST[j.kind]; m.job = null; m.vers.push({ ver: m.ver, s: { ...m.s }, stage: [...m.stage] }); const v = +(m.ver.slice(1)) || 1;
    const qa = 1 + deptPower(S, 'modelos', 'ml') * .08;
    if (P.eff) for (const k in P.eff) if (m.s[k] > 0) m.s[k] = clamp(m.s[k] + P.eff[k] * qa * (1 - m.s[k] / 120), 1, 97);
    if (P.dom) { const k = j.dom; m.s[k] = clamp(m.s[k] + (P.full ? 12 : 9) * qa * (1 - m.s[k] / 115), 1, 97); if (P.full) for (const q of DK) if (q !== k && m.s[q] > 0) m.s[q] = clamp(m.s[q] - 2.5, 1, 97); }
    if (j.kind === 'raciocinio') m.reason = 1;
    if (j.kind === 'interp') { const k = DK.filter(q => m.s[q] > 0).sort((a, b) => m.s[a] - m.s[b])[0]; m.s[k] = clamp(m.s[k] + 10, 1, 97); }
    if (j.kind === 'destila') { const r = j.ratio, d = { ...m, id: uid(S, 'md'), n: `${m.n} Mini`, ver: 'v1', p: +(m.p * r).toFixed(2), a: +(m.a * r).toFixed(2), s: {}, published: false, users: 0, evals: [], vers: [], born: S.hour, stage: [...m.stage, 'destilado'], access: [], lic: 'prop' }; for (const k of DK) d.s[k] = m.s[k] ? clamp(m.s[k] - (1 - r) * 14, 1, 97) : 0; S.models.push(d); note(S, 'bom', `${d.n} criado por destilação: ${d.p}B parâmetros.`, 'laboratorio'); m.vers.pop(); continue; }
    m.ver = `v${v + 1}`; m.stage.push(P.n); S.stat.bestModel = Math.max(S.stat.bestModel || 0, avgScore(m.s)); note(S, 'bom', `${m.n} ${m.ver}: ${P.n} concluído.`, 'laboratorio'); }
}
export function rollback(S, mid) { const m = S.models.find(x => x.id === mid); const v = m?.vers.pop(); if (!v) return no('Não há versão anterior.'); m.s = v.s; m.stage = v.stage; m.ver = v.ver; S._host = null; return yes(`Voltou para ${m.ver}.`); }

// ---------- avaliação
export const BENCH = { cod: 'Programação', mat: 'Matemática', cie: 'Ciências', ling: 'Linguagem', tra: 'Tradução', vis: 'Visão', aud: 'Áudio', vid: 'Vídeo', fac: 'Factualidade', rob: 'Robustez', seg: 'Segurança' };
export function evaluate(S, mid, o = {}) {
  const m = S.models.find(x => x.id === mid); if (!m) return no('Modelo inexistente.');
  const c = Math.round((o.human ? 5000 : 900) * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'pesquisa', -c);
  const detect = has(S, 'contam'), res = {};
  for (const k of DK) { if (!m.s[k]) continue; const infl = m.contam * 22 * (k === 'cod' || k === 'mat' ? 1.2 : .8); res[k] = { bench: clamp(m.s[k] + infl + rr(S, -2, 2), 0, 100), real: m.s[k], human: o.human ? clamp(m.s[k] + rr(S, -1.5, 1.5) - (k === 'fac' ? 3 : 0), 0, 100) : null, contam: detect && infl > 3 ? +infl.toFixed(1) : null }; }
  const prev = m.evals[0], reg = prev ? Object.keys(res).filter(k => prev.res[k] && res[k].real < prev.res[k].real - 1) : [];
  const ev = { h: S.hour, ver: m.ver, res, human: !!o.human, reg, fail: failCases(m), cost: costPerTask(S, m) }; m.evals.unshift(ev); m.evals.length = Math.min(m.evals.length, 8); m.evalOk = m.ver;
  if (reg.length) note(S, 'alerta', `Regressão detectada em ${reg.map(k => BENCH[k]).join(', ')}.`, 'laboratorio');
  return yes('Avaliação concluída.', { ev });
}
const failCases = m => DK.filter(k => m.s[k] > 0 && m.s[k] < 45).map(k => `${BENCH[k]}: erra mais da metade dos casos difíceis.`).concat(m.pii > .12 ? ['Reproduz trechos com dados pessoais encontrados no treino.'] : []).concat(m.s.seg < 40 ? ['Atende pedidos perigosos que deveria recusar.'] : []).concat(m.contam > .2 ? ['Notas de benchmark infladas: as perguntas aparecem nos dados de treino.'] : []);
export const costPerTask = (S, m) => +(m.a * 2e9 * 1500 / 1e15 * .9 * (m.reason ? 3 : 1)).toFixed(4);

// ---------- publicação
export const ACCESS = { app: 'Usado nos seus produtos', api: 'Disponível na sua API', pesos: 'Pesos abertos para download', local: 'Distribuição local licenciada' };
export function publish(S, mid, o) {
  const m = S.models.find(x => x.id === mid); if (!m) return no('Modelo inexistente.'); if (m.job) return no('Aguarde o processamento terminar.');
  const lic = o.lic || 'prop', acc = (o.access || []).filter(a => ACCESS[a]); if (!acc.length) return no('Escolha ao menos uma forma de acesso.');
  if (acc.includes('pesos') && lic === 'prop') return no('Pesos abertos precisam de uma licença: Apache 2.0, MIT ou licença própria com condições.');
  m.published = true; m.lic = lic; m.access = acc; m.card = (o.card || '').slice(0, 600); m.n = (o.n || m.n).slice(0, 24); m.pubAt = S.hour;
  const docs = m.card.length > 60 ? 1 : 0, evaled = m.evalOk === m.ver, safe = m.s.seg; m.trust = clamp(40 + docs * 12 + (evaled ? 14 : -8) + (safe - 50) * .4 - m.risk * 18, 0, 100);
  if (!evaled) { S.rep.trust -= 3; note(S, 'alerta', 'Lançado sem avaliação: maior risco de incidentes e desconfiança de especialistas.'); }
  if (acc.includes('pesos')) { S.rep.transp = clamp(S.rep.transp + 8, 0, 100); S.society[S.company.region].groups.pesquisadores.tmp += 6; for (const r of Object.values(S.society)) r.groups.pesquisadores.v = clamp(r.groups.pesquisadores.v + 2, 0, 100); m.dl = 0; }
  if (docs) S.rep.transp = clamp(S.rep.transp + 3, 0, 100); if (m.risk > .5) { S.society[S.company.region].groups.artistas.tmp -= 8; S.legal = (S.legal || 0) + m.risk; }
  S.stat.bestModel = Math.max(S.stat.bestModel || 0, avgScore(m.s)); emit('launch', m); emit('sfx', 'launch');
  return yes(`${m.n} ${m.ver} publicado.`);
}
export function retire(S, mid) { const m = S.models.find(x => x.id === mid); if (!m) return no('Modelo inexistente.'); m.published = false; for (const p of S.products) if (p.ref === `own:${mid}`) p.ref = null; S.rep.trust -= m.users > 1000 ? 1 : 0; return yes('Modelo descontinuado. Produtos que o usavam ficaram sem modelo.'); }
/** Manutenção: modelos publicados envelhecem frente à fronteira e precisam de atualizações */
export function dailyModels(S) {
  for (const m of S.models.filter(x => x.published)) { const gap = frontier(S) - avgScore(m.s); m.stale = clamp(gap / 30, 0, 1); if (m.access.includes('pesos')) { m.dl = (m.dl || 0) + Math.round(40 * Math.max(0, avgScore(m.s) - 30) * (1 - m.stale) * (S.stat.hype || 1)); } }
}
