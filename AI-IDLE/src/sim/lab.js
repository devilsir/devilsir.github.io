import {calendarElapsedDay,calendarDuration} from './calendar.js';
import {preTrainMem} from './compute.js';
import {cleanBrand} from '../data/branding.js';
// Laboratório: dados → arquitetura → treinamento → pós-treino → avaliação → publicação.
// O modelo de desempenho é uma lei de escala SIMPLIFICADA (estilo Chinchilla) e não reproduz números reais.
import { DK, DOM, LIC } from '../data/models.js';
import { rnd, rr, uid, post, can, no, yes, note, emit, has, clamp, sum, sig, inflation, frontier, now, day, idx } from './core.js';
import { trainPool, trainMem, getModel, avgScore, cloudPrice } from './compute.js';
import { trainingAllocations, canAllocate, preJob } from './training-allocation.js';
import {nextModelVersion, ensureUniqueCurrentVersion} from './model-versions.js';
import { facilities, checkpointRecovery } from './security.js';
import { deptPower } from './work.js';

// ---------- dados
export const SOURCES = {
  documentos: { n: 'Documentos de domínio público', tok: 5, cost: 2500, q:.74,dup:.13,div:.8,lic:'domínio público',risk:0,pii:.05,contam:.06,mix:{ling:.4,fac:.4,tra:.2},d:'Arquivos históricos e documentos públicos com direitos verificados.' },
  matematica: { n: 'Problemas de matemática verificados', tok: 1.8,cost:12000,q:.93,dup:.05,div:.55,lic:'licenciado',risk:0,pii:0,contam:.04,mix:{mat:.85,cie:.15},d:'Resoluções verificadas; bom para raciocínio quantitativo.' },
  dialogos: { n: 'Diálogos multilíngues autorizados', tok:4,cost:8400,q:.79,dup:.1,div:.82,lic:'consentido',risk:0,pii:.03,contam:.04,mix:{ling:.55,tra:.35,rob:.1},d:'Conversas revisadas com variação de idiomas e estilos.' },
  educacao: { n: 'Material didático aberto', release:30,tok:2.5,cost:6800,q:.88,dup:.08,div:.62,lic:'aberta',risk:.01,pii:.01,contam:.05,mix:{cie:.35,mat:.25,ling:.25,fac:.15},d:'Atividades e explicações licenciadas para educação.' },
  testesCodigo: { n: 'Código e testes de software', release:60,tok:7,cost:16000,q:.86,dup:.13,div:.62,lic:'permissiva',risk:.03,pii:.01,contam:.08,mix:{cod:.75,rob:.2,mat:.05},d:'Projetos com casos de teste e correções verificadas.' },
  cienciaDados: { n: 'Bases científicas experimentais', release:90,tok:3,cost:14500,q:.92,dup:.04,div:.58,lic:'aberta',risk:.01,pii:0,contam:.02,mix:{cie:.7,mat:.2,fac:.1},d:'Medições e metadados de estudos com licença compatível.' },
  seguranca: { n: 'Exemplos de segurança e avaliação humana', release:120,tok:.6,cost:22000,q:.94,dup:.02,div:.6,lic:'próprio',risk:0,pii:0,contam:0,mix:{seg:.55,rob:.35,fac:.1},d:'Avaliações revisadas para robustez e segurança; não são um benchmark real.' },
  idiomasRaros: { n: 'Corpus de idiomas sub-representados', release:180,tok:2,cost:18500,q:.84,dup:.06,div:.95,lic:'consentido',risk:0,pii:.02,contam:.02,mix:{tra:.65,ling:.35},d:'Aumenta a diversidade linguística e cultural.' },
  imagemMedica: { n: 'Imagens científicas anotadas',release:240,tok:4,cost:39000,q:.91,dup:.05,div:.6,lic:'licenciado',risk:.01,pii:0,contam:.03,mix:{vis:.7,cie:.3},need:'visao',d:'Diagramas, imagens experimentais e descrições sem dados pessoais.' },
  audioAmbiente: { n: 'Áudio ambiental e sons licenciados',release:300,tok:5,cost:33000,q:.84,dup:.09,div:.7,lic:'licenciado',risk:0,pii:0,contam:.02,mix:{aud:.9,cie:.1},need:'audio',d:'Sons de ambientes variados com metadados.' },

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
export const DATA_CATEGORIES = Object.freeze({
  geral:'Linguagem e conhecimento geral', pesquisa:'Pesquisa e ciência', educacao:'Educação e matemática', codigo:'Programação e engenharia', idiomas:'Idiomas e tradução', multimodal:'Imagem, áudio e vídeo', seguranca:'Segurança e pós-treino', sintetico:'Dados sintéticos'
});
const sourceMeta = {
  documentos:['geral','Arquivo Horizonte'],web:['geral','Rede Atlas Web'],livros:['geral','Consórcio Biblioteca Aberta'],
  matematica:['educacao','Instituto Vetor'],educacao:['educacao','Fundação Aula Aberta'],
  codigo:['codigo','Comunidade Código Livre'],testesCodigo:['codigo','Laboratório TestForge'],
  ciencia:['pesquisa','Consórcio Ciência Aberta'],cienciaDados:['pesquisa','Instituto Prisma de Pesquisa'],
  paralelo:['idiomas','Centro Línguas em Rede'],dialogos:['idiomas','Observatório Linguístico Aurora'],idiomasRaros:['idiomas','Aliança de Diversidade Linguística'],
  imagens:['multimodal','Coletivo Lente Livre'],falas:['multimodal','Instituto Vozes'],video:['multimodal','Estúdio Licença Viva'],midiaweb:['multimodal','Agregador Mídia Global'],imagemMedica:['multimodal','Instituto Prisma de Pesquisa'],audioAmbiente:['multimodal','Arquivo Sonora'],
  seguranca:['seguranca','Laboratório Avalia IA'],humanos:['seguranca','Rede de Especialistas'],sintetico:['sintetico','Sua empresa']
};
export const sourceInfo = key => {const [category,provider]=sourceMeta[key]||['geral','Fornecedor independente'];return {category,provider};};
export const sourceAvailable = (S,d) => calendarElapsedDay(S) >= (d.release || 0);
export const dataQuote = (S,d,scale=1) => {const n=clamp(+scale||1,.25,20);return {scale:n,tokens:+(d.tok*n).toFixed(2),cost:Math.round((d.cost||1500*n)*n*inflation(S))};};
export function trainingDataStats(ds) {
  const groups = new Map(); let total=0,unique=0;
  for (const d of [...ds].sort((a,b)=>b.tok-a.tok)) {
    total+=d.tok;const clean=d.tok*(1-clamp(d.dup||0,0,.98)), key=d.src||d.id, seen=groups.get(key)||0;
    const overlap=Math.min(clean,seen)*.65;
    unique+=Math.max(0,clean-overlap);groups.set(key,seen+clean-overlap);
  }
  return {total,unique,dup:total?clamp(1-unique/total,0,.98):0};
}
export function buyData(S, src, scale = 1) {
  const D = SOURCES[src]; if (!D) return no('Fonte inválida.'); if (!sourceAvailable(S,D)) return no('Este lote ainda não chegou ao mercado.'); if (D.need && !has(S, D.need)) return no('Requer pesquisa antes.'); scale = clamp(+scale || 1, .25, 20);
  let mix = D.mix, q = D.q;
  if (D.synth) { const m = S.models.filter(x => x.published).sort((a, b) => avgScore(b.s) - avgScore(a.s))[0]; if (!m) return no('Publique um modelo próprio para gerar dados sintéticos.'); mix = Object.fromEntries(DK.filter(k => m.s[k] > 0).map(k => [k, 1 / DK.filter(k => m.s[k] > 0).length])); q = clamp(avgScore(m.s) / 100, .3, .8); }
  const c = dataQuote(S,D,scale).cost; if (!can(S, c)) return no('Caixa insuficiente.');
  post(S, 'dados', -c); const d = { id: uid(S, 'd'), n: `${D.n}${scale !== 1 ? ` ×${scale}` : ''} · lote ${S.nextId-1}`, src, tok: +(D.tok * scale).toFixed(2), q, dup: D.dup, div: D.div, lic: D.lic, risk: D.risk, pii: D.pii, contam: D.contam, mix, work: 0, human: D.post ? 1 : 0, synth: D.synth || 0, clean: 0 };
  S.datasets.push(d); if (D.risk > .5) S.rep.transp = Math.max(0, S.rep.transp - 1);
  return yes(`Conjunto adquirido: ${d.tok} bilhões de tokens.`);
}
/** Limpeza: remove duplicatas e dados pessoais, melhora a qualidade, perde volume */
export function clean(S, id, level) {
  const d = S.datasets.find(x => x.id === id); if (!d) return no('Conjunto inexistente.'); if (d.work) return no('Já está sendo processado.');
  const c = Math.round(d.tok * (level === 'forte' ? 900 : 380) * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.');
  post(S, 'dados', -c); d.work = level === 'forte' ? 2 : 1; d.wleft = (level === 'forte' ? 9 : 4) * Math.max(1, Math.sqrt(d.tok) / 3); return yes('Processamento iniciado. A equipe de Dados e modelos acelera.');
}
export function dailyDataReleases(S) {
  for (const d of Object.values(SOURCES)) if (d.release && calendarElapsedDay(S) === d.release) note(S,'info', 'Novo conjunto de dados no mercado: '+d.n, 'laboratorio', {tab:'Dados'});
}
export function dailyData(S) {
  const pw = 1 + deptPower(S, 'modelos', 'dad') + facilities(S).data * .8;
  for (const d of S.datasets) if (d.work) { d.wleft -= pw; if (d.wleft <= 0) {
    const f = d.work === 2, dd = has(S, 'dedup') ? (f ? .88 : .6) : (f ? .55 : .3); d.tok = +(d.tok * (1 - d.dup * dd) * (f ? .92 : .97)).toFixed(2); d.dup *= 1 - dd; d.pii *= f ? .1 : .45; d.q = Math.min(.98, d.q + (f ? .14 : .06)); if (has(S, 'contam')) d.contam *= .15; else if (facilities(S).data >= 2) d.contam *= .7; d.clean = Math.max(d.clean, d.work); d.work = 0;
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
  traducao: { n: 'Tradução', dom: { tra: 1.6, ling: .5 } }, educacao: { n: 'Educação', dom: { fac: 1.2, seg: .8, ling: .5 } }, visao: { n: 'Visão', dom: { vis: 1.6 }, mod: 'vis' }, voz: { n: 'Voz', dom: { aud: 1.6, ling: .3 }, mod: 'aud' }, midia: { n: 'Imagem e vídeo (multimodal)', dom: { vid: 1.6, vis: .6 }, mod: 'vid' }, imagem: { n:'Geração de imagens',dom:{vis:1.8,ling:.2},mod:'vis',need:'video',media:1 }, video:{n:'Geração de vídeo',dom:{vid:1.8,vis:.6},mod:'vid',media:1}, sinteseVoz:{n:'Síntese de voz',dom:{aud:1.8,ling:.5},mod:'aud',media:1},
};
export function planSpec(o) {
  const p = clamp(+o.p || 1, .1, 2000), a = o.arch === 'moe' ? Math.max(.001,+(p * clamp(+o.act || .15, .03, .5)).toFixed(3)) : p, ctx = clamp(Math.round(+o.ctx || 4), 2, 1000);
  return { n: (o.n || 'Modelo').slice(0, 24), p, a, ctx,contextVersion:1, arch: o.arch || 'denso', purpose: o.purpose || 'geral', layers: Math.round(8 + Math.pow(p, .36) * 9), dim: Math.round(256 * Math.pow(p, .33) / 64) * 64, heads: Math.max(4, Math.round(Math.pow(p, .33) * 6)), experts: o.arch === 'moe' ? Math.round(1 / clamp(+o.act || .15, .03, .5)) * 2 : 1 };
}
/** FLOPs de treino ≈ 6 × parâmetros ativos × tokens */
export const flops = (a, tokB, epochs = 1) => 6 * a * 1e9 * tokB * 1e9 * epochs;
export function trainingEstimate(S,o,tokens) {
  const sp=planSpec(o),epochs=clamp(+o.epochs||1,1,8),batch=+o.batch||512,prec=o.prec||'bf16';
  const fl=flops(sp.a,tokens,epochs),mem=preTrainMem(sp,prec,batch),plan=trainingAllocations(S,{key:'estimate',kind:'pre',where:o.where||'all',mem,order:S.hour+1}).get('estimate'),pool=plan.pool,factor=(prec==='fp8'?1.55:prec==='fp32'?.5:1)*(batch<128?.7:batch>4096?.9:1),hrs=pool.eff?fl/(pool.eff*factor*3600):Infinity;
  return {sp,pool,epochs,batch,prec,fl,mem,hrs,factor,available:plan.available,fits:plan.fits};
}

// ---------- treinamento
export function trainingTechRequirements(o){
  const sp=planSpec(o),p=PURPOSE[sp.purpose],need=[ARCH[sp.arch]?.need,sp.ctx>32?'atencao':null,p?.need,p?.mod==='vid'?'video':p?.mod==='vis'?'visao':p?.mod==='aud'?'audio':null];
  return [...new Set(need.filter(Boolean))];
}
export const eligiblePretrain=d=>!d.human&&!d.work&&Number.isFinite(d.tok)&&d.tok>0;
export function trainingInputs(S,o) {
  const sp=planSpec(o), ds=[...new Set(o.data||[])].map(id=>S.datasets.find(d=>d.id===id)).filter(d=>d&&eligiblePretrain(d)), dat=trainingDataStats(ds), tok=dat.total;
  const mean=key=>tok?sum(ds,d=>(d[key]||0)*d.tok)/tok:0;
  return {sp,ds,data:ds.map(d=>d.id),tok,epochs:clamp(+o.epochs||1,1,8),lr:clamp(+o.lr||3,.1,30),batch:+o.batch||512,prec:o.prec||'bf16',val:clamp(+o.val||.05,.01,.2),where:o.where||'all',ckEvery:clamp(+o.ck||5,1,25),mix:mixOf(ds),q:mean('q'),uniqueTok:dat.unique,dup:dat.dup,div:mean('div'),pii:mean('pii'),contam:mean('contam'),risk:ds.length?Math.max(...ds.map(d=>d.risk||0)):0,synth:tok?sum(ds,d=>d.synth?d.tok:0)/tok:0,diverged:0};
}
export function divergenceRisk(S,t) {
  return Math.max(0,t.lr-8)*.0006+(t.prec==='fp8'?(has(S,'quant8')?.00006:.00025):0)+(t.batch<64?.0004:0);
}
export function startTraining(S, o) {
  const config=trainingInputs(S,o), {sp,ds,tok,epochs,prec,batch,where}=config; if (sp.arch !== 'denso' && sp.arch !== 'especialista' && ARCH[sp.arch].need && !has(S, ARCH[sp.arch].need)) return no('Requer pesquisa antes.');
  if (sp.ctx > 32 && !has(S, 'atencao')) return no('Contextos acima de 32 mil tokens exigem Atenção eficiente.');
  const P = PURPOSE[sp.purpose]; if (!P) return no('Finalidade inválida.'); if (P.need&&!has(S,P.need)) return no('Requer Geração de mídia.'); if (P.mod === 'vid' && !has(S, 'video')) return no('Requer Geração de mídia.'); if (P.mod === 'vis' && !has(S, 'visao')) return no('Requer Codificador de visão.'); if (P.mod === 'aud' && !has(S, 'audio')) return no('Requer Fala e som.');
  if (!ds.length || !tok) return no('Selecione ao menos um conjunto de dados de pré-treino.');
  if(P.media&&!ds.some(d=>(d.mix?.[P.mod]||0)>0))return no('Selecione dados da modalidade escolhida.');
  const steps = flops(sp.a, tok, epochs), pool = trainPool(S, where);
  if (!pool.raw) return no('Nenhum servidor ou GPU alugada na função Treino.');
  const mem = preTrainMem(sp,prec,batch); if (mem > pool.vram * .92) return no(`Memória insuficiente: precisa de ~${Math.ceil(mem)} GB de VRAM entre as GPUs de treino; há ${pool.vram} GB. Reduza o modelo ou some GPUs.`);
  if(!canAllocate(S,{key:'new',kind:'pre',where:o.where||'all',mem,order:S.hour+1}))return no('Memória compartilhada insuficiente: pause outro treino ou adicione GPUs.');
  const {ds: selected,...inputs}=config;
  const t={...inputs,brand:cleanBrand(o.brand,S.company),id:uid(S,'tr'),started:S.hour,status:'rodando',done:0,total:steps,last:0,ck:0,loss:[],vloss:[],log:[],hours:0,cost:0,kwh:0,fail:0};
  S.trainings.unshift(t); trimTrainings(S); emit('sfx', 'train'); note(S, 'info', `Treinamento de ${sp.n} iniciado: ${(steps / 1e21).toFixed(2)} ZFLOP necessários.`, 'laboratorio');
  return yes('Treinamento iniciado. Acompanhe a perda (loss) de treino e validação.', { t });
}
function trimTrainings(S){let ended=0;S.trainings=S.trainings.filter(t=>['rodando','pausado'].includes(t.status)||++ended<=12);}
const mixOf = ds => { const m = {}, T = sum(ds, d => d.tok); for (const d of ds) for (const k in d.mix || {}) m[k] = (m[k] || 0) + d.mix[k] * d.tok / T; return m; };
/** Curvas de perda. Overfitting aparece quando as épocas repetem dados demais ou a taxa de aprendizado é alta */
function lossAt(t, f) {
  const N = t.sp.a * 1e9 * (t.sp.arch === 'moe' ? 1.9 : 1), D = Math.max(1, (t.uniqueTok ?? t.tok) * 1e9 * f * t.epochs), qd = .6 + t.q * .6 - t.dup * .5, lrBad = Math.abs(Math.log(t.lr / 3)) * .18;
  const base = 1.69 + 406.4 / Math.pow(N, .34) + 410.7 / Math.pow(D * qd, .28) + lrBad * .4;
  const ep = f * t.epochs, over = Math.max(0, ep - 1.15) * (.09 + t.dup * .4) * (60 / (t.tok + 6)) * Math.min(3, t.sp.a / 7 + .4);
  return { tr: base - over * .7, va: base + over + (t.diverged ? .6 : 0) };
}
export function tickTraining(S,alloc=trainingAllocations(S)) {
 for(const t of S.trainings.filter(x=>x.status==='rodando'&&x.sp)){
  const plan=alloc.get(t.id),pool=plan?.pool;
  if(!pool?.eff){t.thr=0;if(!t.idleW){t.idleW=1;note(S,'alerta',t.sp.n+': treino aguardando GPUs ou VRAM disponível.','laboratorio');}continue;}
  t.idleW=0;
  const prec = t.prec === 'fp8' ? 1.55 : t.prec === 'fp32' ? .5 : 1, bs = t.batch < 128 ? .7 : t.batch > 4096 ? .9 : 1, thr = pool.eff * prec * bs * 3600;
  t.done = Math.min(t.total,t.done+thr); t.hours++; t.thr = thr / 3600; t.pool = pool;
  // instabilidade: taxa de aprendizado alta demais ou precisão de 8 bits sem cuidado
  const risk = divergenceRisk(S,t);
  if (!t.diverged && rnd(S) < risk) { t.diverged = 1; tlogT(S, t, 'Loss explodiu (divergência). Volte a um checkpoint e reduza a taxa de aprendizado.'); note(S, 'ruim', `${t.sp.n}: a perda explodiu.`, 'laboratorio'); emit('sfx', 'fail'); }
  // falhas de hardware: muitas GPUs → interrupções frequentes; sem checkpoint, perde-se progresso
  if (rnd(S) < pool.n * .00004 * S.diff.risk * (has(S, 'prevent') ? .6 : 1)) { const recovered = checkpointRecovery(S,t), lost = t.done - recovered; t.done = recovered; t.fail++; tlogT(S, t, `Falha de nó: retomado do checkpoint, ${(lost / t.total * 100).toFixed(1)}% de progresso perdido.`); emit('sfx', 'fail'); }
  const f = clamp(t.done / t.total, 0, 1), ck = t.ckEvery / 100; if (Math.floor(f / ck) > Math.floor(t.last / ck) || f >= 1) { t.ck = t.done; t.ckN = (t.ckN || 0) + 1; const L = lossAt(t, f); t.loss.push(+L.tr.toFixed(3)); t.vloss.push(+L.va.toFixed(3)); post(S, 'dados', -t.tok * 4 * ck); }
  t.last = f; if (f >= 1) { t.status = 'concluido'; finishTraining(S, t); }
 }
 trimTrainings(S);
}
const tlogT = (S, t, x) => { t.log.unshift({ h: S.hour, x }); t.log.length = Math.min(t.log.length, 20); };
export function trainCtl(S, id, a) {
  const t = S.trainings.find(x => x.id === id); if (!t) return no('Treino não encontrado.');
  if (!['rodando', 'pausado'].includes(t.status)) return no('Treinamento já encerrado.');
  if (a === 'pausar' && t.status === 'rodando') {t.status = 'pausado';t.thr=0;} else if (a === 'retomar' && t.status === 'pausado') { if(!canAllocate(S,preJob(t)))return no('Memória insuficiente para retomar junto com os outros treinos.');t.status = 'rodando'; }
  else if (a === 'checkpoint' && t.ck) { t.done = Math.max(0, t.ck - t.total * t.ckEvery / 100); t.diverged = 0; t.lr = Math.min(t.lr, 3); t.loss = t.loss.slice(0, -1); t.vloss = t.vloss.slice(0, -1); tlogT(S, t, 'Voltou ao checkpoint anterior com taxa de aprendizado reduzida.'); }
  else if (a === 'parar') { if (t.done / t.total < .15) return no('Pouco treinado para salvar um modelo.'); t.status = 'concluido'; t.total = t.done; finishTraining(S, t); }
  else if (a === 'cancelar') t.status = 'cancelado'; else return no('Ação indisponível.'); return yes('Feito.');
}
/** Resultado: notas por domínio a partir da perda final, mistura de dados e propósito */
export function trainingOutcome(S,t,f=1) {
  const L = lossAt(t, f), gen = clamp(82 - (L.va - 1.9) * 36, 5, 96), P = PURPOSE[t.sp.purpose], spec = t.sp.arch === 'especialista';
  const dataSupport=clamp(Math.sqrt((t.uniqueTok??t.tok)*f/Math.max(.1,t.sp.a*4)),0,1),contextGain=t.sp.contextVersion?Math.min(3,Math.max(0,Math.log2(t.sp.ctx/4))*.65)*dataSupport:0;
  const s = {}; for (const k of DK) {
    const mod = k === 'vis' || k === 'aud' || k === 'vid'; if (mod && !(P.mod === k || (t.sp.arch === 'multimodal' && (k === 'vis' || (k === 'aud' && has(S, 'audio')))) || (P.mod === 'vid' && k === 'vis'))) { s[k] = 0; continue; }
    const d = t.mix[k] || 0, foc = P.dom[k] || 0, cover = clamp(Math.sqrt(d * 6), .25, 1.25);
    s[k] = clamp(gen * (.55 + .45 * cover) + foc * (spec ? 12 : 6) - (spec && !foc ? 14 : 0) - t.synth * 18 + (k === 'seg' ? -12 - t.risk * 4 : 0) + (k === 'fac' ? -8 : 0) - (mod && !d ? 25 : 0) + (k==='rob'?contextGain:k==='fac'?contextGain*.55:0), 3, 97);
  }
  return {s,L};
}
function finishTraining(S, t) {
  const existing = S.models.find(m => m.id === t.modelId) || S.models.find(m => m.train === t.id && !m.derivedFrom && !m.stage?.includes('destilado'));
  if (existing) { t.modelId = existing.id; return; }
  const f=clamp(t.done/flops(t.sp.a,t.tok,t.epochs),0,1), {s,L}=trainingOutcome(S,t,f);
  const m = { id: uid(S, 'md'), n: t.sp.n,brand:cleanBrand(t.brand,S.company), ...nextModelVersion(S,t.sp.n), sp: t.sp, p: t.sp.p, a: t.sp.a, ctx: t.sp.ctx, base: { ...s }, s, stage: ['pré-treino'], data: t.data, contam: t.contam, pii: t.pii, risk: t.risk, published: false, retired:false, lic: 'prop', access: [], card: '', users: 0, evals: [], born: S.hour,versionAt:S.hour, gen: L.va, trust: 0, vers: [], train: t.id };
  t.modelId = m.id; S.models.push(m); S.stat.bestModel = Math.max(S.stat.bestModel || 0, avgScore(s)); emit('sfx', 'success');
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
  const mem = trainMem(m.p, 'bf16', kind === 'lora' ? 'lora' : 'full', 256); if (mem > pool.vram * .92) return no(`Memória insuficiente para esta técnica: ~${Math.ceil(mem)} GB necessários, ${pool.vram} GB disponíveis.${kind === 'full' && has(S, 'lora') ? ' Experimente LoRA.' : ''}`);
  if(!canAllocate(S,{key:'post:'+m.id,kind:'post',where:'all',mem,order:S.hour+1}))return no('Memória compartilhada insuficiente para este pós-treino.');
  if (kind === 'sft' && !S.datasets.some(d => d.human)) return no('Compre demonstrações de especialistas (dados humanos) antes.');
  if (kind === 'rlhf' && !S.staff.some(p => p.role === 'avaliador' || p.role === 'seguranca')) return no('Contrate avaliadores humanos ou pessoas de segurança.');
  if (P.dom && !DOM[o.dom]) return no('Escolha um domínio.');
  const c = Math.round(P.cost * Math.max(1, Math.sqrt(m.p / 7)) * inflation(S)); if (!can(S, c)) return no('Caixa insuficiente.'); post(S, 'pesquisa', -c);
  m.job = { kind, mem, nominal:pool.eff, started:S.hour, dom: o.dom, ratio: clamp(+o.ratio || .3, .05, .7), left: Math.round(clamp(40 + m.a * 3 / Math.max(.2, pool.eff / 1e15), 24, 2400) * (kind === 'lora' ? .4 : 1)), tot: 0 }; m.job.tot = m.job.left;
  return yes(`${P.n} iniciado: cerca de ${calendarDuration(m.job.left)} de calendário com a capacidade prevista.`);
}
export function tickPost(S,alloc=trainingAllocations(S)) {
  for (const m of S.models) { if (!m.job) continue; const pool=alloc.get('post:'+m.id)?.pool;if(!pool?.eff)continue;const nominal=m.job.nominal||trainPool(S).eff;m.job.left-=pool.eff/Math.max(1,nominal);if(m.job.left>0)continue;
    const j = m.job, P = POST[j.kind]; m.job = null; m.vers.push({ ver: m.ver, s: { ...m.s }, stage: [...m.stage] });
    const qa = 1 + deptPower(S, 'modelos', 'ml') * .08;
    if (P.eff) for (const k in P.eff) if (m.s[k] > 0) m.s[k] = clamp(m.s[k] + P.eff[k] * qa * (1 - m.s[k] / 120), 1, 97);
    if (P.dom) { const k = j.dom; m.s[k] = clamp(m.s[k] + (P.full ? 12 : 9) * qa * (1 - m.s[k] / 115), 1, 97); if (P.full) for (const q of DK) if (q !== k && m.s[q] > 0) m.s[q] = clamp(m.s[q] - 2.5, 1, 97); }
    if (j.kind === 'raciocinio') m.reason = 1;
    if (j.kind === 'interp') { const k = DK.filter(q => m.s[q] > 0).sort((a, b) => m.s[a] - m.s[b])[0]; m.s[k] = clamp(m.s[k] + 10, 1, 97); }
    if (j.kind === 'destila') { const r = j.ratio, d = { ...m, brand:cleanBrand(m.brand,S.company), id: uid(S, 'md'), derivedFrom: m.id, continuous: null,n: `${m.n} Mini`, ...nextModelVersion(S,m.n+' Mini'), evalOk:null, p: +(m.p * r).toFixed(2), a: +(m.a * r).toFixed(2), s: {}, published: false, retired:false,retiredAt:null,pubAt:null, users: 0, evals: [], vers: [], born: S.hour,versionAt:S.hour, stage: [...m.stage, 'destilado'], access: [], lic: 'prop' }; for (const k of DK) d.s[k] = m.s[k] ? clamp(m.s[k] - (1 - r) * 14, 1, 97) : 0; S.models.push(d); note(S, 'bom', `${d.n} criado por destilação: ${d.p}B parâmetros.`, 'laboratorio'); m.vers.pop(); continue; }
    Object.assign(m,nextModelVersion(S,m.n));m.versionAt=S.hour; m.stage.push(P.n); S.stat.bestModel = Math.max(S.stat.bestModel || 0, avgScore(m.s)); note(S, 'bom', `${m.n} ${m.ver}: ${P.n} concluído.`, 'laboratorio'); }
}
export function rollback(S, mid) { const m = S.models.find(x => x.id === mid); const v = m?.vers.pop(); if (!v) return no('Não há versão anterior.'); m.s = v.s; m.stage = v.stage; m.ver = v.ver; ensureUniqueCurrentVersion(S,m); S._host = null; return yes(`Voltou para ${m.ver}.`); }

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
  m.published = true;m.retired=false;m.retiredAt=null; m.lic = lic; m.access = acc; m.card = (o.card || '').slice(0, 600); m.n = (o.n || m.n).trim().slice(0, 24) || m.n; ensureUniqueCurrentVersion(S,m); m.pubAt = S.hour;
  const docs = m.card.length > 60 ? 1 : 0, evaled = m.evalOk === m.ver, safe = m.s.seg; m.trust = clamp(40 + docs * 12 + (evaled ? 14 : -8) + (safe - 50) * .4 - m.risk * 18, 0, 100);
  if (!evaled) { S.rep.trust -= 3; note(S, 'alerta', 'Lançado sem avaliação: maior risco de incidentes e desconfiança de especialistas.'); }
  if (acc.includes('pesos')) { S.rep.transp = clamp(S.rep.transp + 8, 0, 100); S.society[S.company.region].groups.pesquisadores.tmp += 6; for (const r of Object.values(S.society)) r.groups.pesquisadores.v = clamp(r.groups.pesquisadores.v + 2, 0, 100); m.dl = 0; }
  if (docs) S.rep.transp = clamp(S.rep.transp + 3, 0, 100); if (m.risk > .5) { S.society[S.company.region].groups.artistas.tmp -= 8; S.legal = (S.legal || 0) + m.risk; }
  S.stat.bestModel = Math.max(S.stat.bestModel || 0, avgScore(m.s)); emit('launch', m); emit('sfx', 'launch');
  return yes(`${m.n} ${m.ver} publicado.`);
}
export function retire(S, mid) { const m = S.models.find(x => x.id === mid); if (!m) return no('Modelo inexistente.');if(!m.published)return no('O modelo não está publicado.'); m.published = false;m.retired=true;m.retiredAt=S.hour;if(m.continuous?.on)setContinuous(S,m.id,false); for (const p of S.products) if (p.ref === `own:${mid}`) p.ref = null; S.rep.trust -= m.users > 1000 ? 1 : 0; return yes('Modelo descontinuado. Produtos que o usavam ficaram sem modelo.'); }
/** Manutenção: modelos publicados envelhecem frente à fronteira e precisam de atualizações */
export function dailyModels(S) {
  for (const m of S.models.filter(x => x.published)) { const gap = frontier(S) - avgScore(m.s); m.stale = clamp(gap / 30, 0, 1); if (m.access.includes('pesos')) { m.dl = (m.dl || 0) + Math.round(40 * Math.max(0, avgScore(m.s) - 30) * (1 - m.stale) * (S.stat.hype || 1)); } }
}


export const CONTINUOUS_INTERVAL=7*24;
export const CONTINUOUS_EFFICIENCY=.6;
export function continuousData(S,m){
 const mode=PURPOSE[m.sp?.purpose]?.mod;
 return S.datasets.filter(d=>!d.work&&!d.human&&d.tok>0&&(!mode||(d.mix?.[mode]||0)>0));
}
export function continuousQuote(S,m){
 const ds=continuousData(S,m),data=trainingDataStats(ds),tokens=Math.min(data.unique,Math.max(.05,m.p*.25));
 const mem=trainMem(m.p,'bf16','lora',256),total=flops(m.a,tokens,1);
 return {ds,tokens,mem,total,cost:Math.round((2200+tokens*5500+500*Math.sqrt(m.p))*inflation(S)*1.5)};
}
export function setContinuous(S,id,on,where='all'){
 const m=S.models.find(x=>x.id===id);if(!m)return no('Modelo inexistente.');
 if(!on){if(m.continuous){m.continuous.on=false;m.continuous.total=0;m.continuous.done=0;m.continuous.blocked='';}return yes('Treinamento contínuo desativado. A versão atual foi preservada.');}
 if(m.continuous?.on)return no('Treinamento contínuo já ativado.');
 if(!['all','own','cloud'].includes(where))return no('Origem de GPUs inválida.');
 const q=continuousQuote(S,m);if(!q.tokens)return no('Adquira dados compatíveis para o treino contínuo.');
 const p=trainPool(S,where);if(q.mem>p.vram*.92||!p.raw)return no('Precisa de GPUs de treino e VRAM suficientes.');
 m.continuous={on:true,where,next:S.hour,started:S.hour,done:0,total:0,cost:0,cycles:m.continuous?.cycles||0,paid:m.continuous?.paid||0,blocked:''};
 return yes('Treinamento contínuo ativado. As novas versões são geradas automaticamente a cada ciclo.');
}
export function prepareContinuous(S){
 for(const m of S.models){
  const c=m.continuous;if(!c?.on)continue;
  if(m.job||S.hour<c.next)continue;
  if(c.total>0){if(c.blocked==='caixa'&&can(S,c.nextCost??1))c.blocked='';continue;}
  const q=continuousQuote(S,m);
  if(!q.tokens){c.blocked='dados';continue;}
  c.done=0;c.total=q.total;c.cost=q.cost;c.spent=0;c.started=S.hour;c.blocked='';
  const n=sum(q.ds,d=>d.tok);c.quality=sum(q.ds,d=>d.q*d.tok)/n;c.mix=mixOf(q.ds);
  c.risk=Math.max(...q.ds.map(d=>d.risk||0));c.contam=sum(q.ds,d=>(d.contam||0)*d.tok)/n;c.pii=sum(q.ds,d=>(d.pii||0)*d.tok)/n;
 }
}
export function tickContinuous(S,alloc=trainingAllocations(S)){
 for(const m of S.models){
  const c=m.continuous;if(!c?.on||!c.total||m.job||S.hour<c.next)continue;
  const pool=alloc.get('auto:'+m.id)?.pool;
  if(!pool?.eff){if(c.blocked!=='caixa')c.blocked='memória';continue;}
  const delta=Math.min(c.total-c.done,pool.eff*3600*CONTINUOUS_EFFICIENCY),cost=c.cost*delta/c.total;
  if(!can(S,cost)){c.blocked='caixa';c.nextCost=cost;continue;}
  c.blocked='';delete c.nextCost;post(S,'pesquisa',-cost);c.spent+=cost;c.paid+=cost;c.done+=delta;
  if(c.done+1e-6<c.total)continue;
  m.vers||=[];m.vers.push({ver:m.ver,s:{...m.s},stage:[...m.stage]});
  if(m.vers.length>12)m.vers.shift();
  for(const k of DK)if(m.s[k]>0){
   const coverage=c.mix[k]||0;
   m.s[k]=clamp(m.s[k]+(.15+Math.sqrt(coverage)*1.5)*c.quality*(1-m.s[k]/100)/(1+.12*c.cycles),1,97);
  }
  m.risk=Math.max(m.risk||0,c.risk);m.contam=Math.max(m.contam||0,c.contam*.35);m.pii=Math.max(m.pii||0,c.pii*.35);
  Object.assign(m,nextModelVersion(S,m.n));m.versionAt=S.hour;if(!m.stage.includes('treinamento contínuo'))m.stage.push('treinamento contínuo');
  c.cycles++;c.total=0;c.done=0;c.next=Math.max(S.hour+1,c.started+CONTINUOUS_INTERVAL);S._host=null;
  S.stat.bestModel=Math.max(S.stat.bestModel||0,avgScore(m.s));
  note(S,'bom',m.n+' '+m.ver+': nova versão automática do treinamento contínuo. Reavalie o modelo.','laboratorio');
 }
}
