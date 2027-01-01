import { clamp, has } from './core.js';
import { BENCHMARK_GENERAL, overallBenchmark } from './compute.js';
import { ARCH, PURPOSE, trainingInputs, trainingEstimate, trainingOutcome, trainingTechRequirements, divergenceRisk } from './lab.js';

export const FORECAST_LEVELS = [
  {id:'forecast1',margin:.20},
  {id:'forecast2',margin:.10},
  {id:'forecast3',margin:.05}
];
export const forecastLevel = S => [...FORECAST_LEVELS].reverse().find(x=>has(S,x.id))||null;
const range = (value,margin) => ({value,low:clamp(value*(1-margin),0,100),high:clamp(value*(1+margin),0,100)});
const fmt = v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:2});
const score = (S,t) => overallBenchmark(trainingOutcome(S,t).s);
const factors = (S,t,base,predict,o,e) => {
  const sp=t.sp, specs=(patch)=>({...t,sp:{...sp,...patch}}), param=x=>specs({p:x,a:sp.arch==='moe'?Math.max(.001,+(x*sp.a/sp.p).toFixed(3)):x});
  const alt=(label,v)=>({label,t:v});
  const finite=(v)=>Number.isFinite(v)?v:null;
  const whereLabel={own:'só próprios',cloud:'só nuvem',all:'próprios + nuvem'};
  const ctxMax=has(S,'atencao')?1000:32,ctxs=[Math.max(2,Math.round(sp.ctx/2)),Math.min(ctxMax,Math.round(sp.ctx*2))];
  const optionsFor=(xs,current,make,label)=>[...new Set(xs)].filter(x=>x!==current).map(x=>alt(label(x),make(x)));
  const eqMix=Object.fromEntries(BENCHMARK_GENERAL.map(k=>[k,1/8]));
  const focus=PURPOSE[sp.purpose].dom;
  const favored=Object.keys(focus).find(k=>BENCHMARK_GENERAL.includes(k))||'cod';
  const targetMix={...eqMix,[favored]:.35};const denom=Object.values(targetMix).reduce((a,b)=>a+b,0);
  for(const k in targetMix)targetMix[k]/=denom;
  const refs=[
    {id:'capacity',n:'Parâmetros totais',color:'#a99bf5',detail:fmt(sp.p)+' B totais · '+fmt(sp.a)+' B ativos. Mais pesos exigem VRAM e cálculo.',alts:optionsFor([Math.max(.1,sp.p*.8),Math.min(2000,sp.p*1.2)],sp.p,param,x=>fmt(x)+' B totais')},
    {id:'architecture',n:'Arquitetura',color:'#bc91e7',detail:ARCH[sp.arch].n+'. MoE muda a fração ativa; especialização redistribui qualidade; multimodal abre modalidades. Alternativas teóricas podem exigir pesquisas ou dados adicionais.',alts:optionsFor(['denso','moe','especialista','multimodal'],sp.arch,x=>specs({arch:x,a:x==='moe'?Math.max(.001,+(sp.p*.15).toFixed(3)):sp.p}),x=>ARCH[x].n+(x==='moe'?' (15% ativos)':''))},
    {id:'active',n:'Fração ativa (MoE)',color:'#9775d2',detail:sp.arch==='moe'?fmt(sp.a/sp.p*100)+'% ativos.': 'Só altera a qualidade e o cálculo quando a arquitetura é MoE.',alts:sp.arch==='moe'?optionsFor([Math.max(.03,sp.a/sp.p*.8),Math.min(.5,sp.a/sp.p*1.2)],sp.a/sp.p,x=>specs({a:Math.max(.001,+(sp.p*x).toFixed(3))}),x=>fmt(x*100)+'% ativos'):[]},
    {id:'volume',n:'Tokens / volume de dados',color:'#7ec8e3',detail:fmt(t.tok)+' B brutos · '+fmt(t.uniqueTok)+' B únicos. Mesma proporção de duplicação e mistura nas alternativas.',alts:[alt('−20% de tokens',{...t,tok:t.tok*.8,uniqueTok:t.uniqueTok*.8}),alt('+20% de tokens',{...t,tok:t.tok*1.2,uniqueTok:t.uniqueTok*1.2})]},
    {id:'quality',n:'Qualidade e duplicatas',color:'#70d9a5',detail:'Qualidade '+fmt(t.q*100)+'% · repetição '+fmt(t.dup*100)+'% · sintéticos '+fmt(t.synth*100)+'% · risco jurídico '+fmt(t.risk*100)+'%. A quantidade de tokens úteis acompanha a duplicação.',alts:[alt('Qualidade +10 p.p., duplicatas −10 p.p.',{...t,q:clamp(t.q+.1,0,1),dup:clamp(t.dup-.1,0,.98),uniqueTok:t.tok*(1-clamp(t.dup-.1,0,.98))}),alt('Qualidade −10 p.p., duplicatas +10 p.p.',{...t,q:clamp(t.q-.1,0,1),dup:clamp(t.dup+.1,0,.98),uniqueTok:t.tok*(1-clamp(t.dup+.1,0,.98))})]},
    {id:'purpose',n:'Finalidade',color:'#f2b35d',detail:PURPOSE[sp.purpose].n+'. Mesmos dados; a finalidade muda a ênfase por domínio e pode exigir dados da modalidade.',alts:optionsFor(['geral','codigo','ciencia','traducao'],sp.purpose,x=>specs({purpose:x}),x=>PURPOSE[x].n)},
    {id:'mix',n:'Mistura / diversidade dos dados',color:'#a5d7b7',detail:t.ds.length+' conjunto(s). A cobertura de domínios muda a nota; essas misturas são cenários teóricos.',alts:[alt('Mistura uniforme dos oito domínios gerais',{...t,mix:eqMix}),alt('Mistura mais concentrada em '+favored,{...t,mix:targetMix})]},
    {id:'context',n:'Janela de contexto',color:'#73b3ff',detail:fmt(sp.ctx)+' mil tokens. Contexto amplo aumenta moderadamente robustez e factualidade se houver dados úteis suficientes; pode elevar VRAM e reduzir vazão de inferência. Não implica memória perfeita.',alts:optionsFor(ctxs,sp.ctx,x=>specs({ctx:x}),x=>fmt(x)+' mil tokens')},
    {id:'epochs',n:'Épocas',color:'#ee8fa1',detail:fmt(t.epochs)+' passagem(ns) pelos dados. Mais épocas podem causar sobreajuste.',alts:optionsFor([Math.max(1,t.epochs-1),Math.min(8,t.epochs+1)],t.epochs,x=>({...t,epochs:x}),x=>fmt(x)+' época(s)')},
    {id:'lr',n:'Taxa de aprendizado',color:'#8da8ff',detail:fmt(t.lr)+' × 10⁻⁴. Alterar pode aumentar perda e risco de divergência.',alts:optionsFor([Math.max(.1,t.lr*.7),Math.min(30,t.lr*1.3)],t.lr,x=>({...t,lr:x}),x=>fmt(x)+' × 10⁻⁴')},
    {id:'batch',n:'Tamanho do lote',color:'#9db9d2',detail:fmt(t.batch)+' sequências. Lotes alteram VRAM, vazão e risco: não a nota estável.',alts:[],op:['batch',t.batch===32?512:32]},
    {id:'precision',n:'Precisão numérica',color:'#b1c6d8',detail:t.prec.toUpperCase()+'. FP8 acelera mas aumenta risco; FP32 consome mais memória e é mais lento.',alts:[],op:['prec',t.prec==='fp8'?'fp32':'fp8']},
    {id:'checkpoint',n:'Checkpoint',color:'#dba8a8',detail:'A cada '+t.ckEvery+'%: até '+Math.ceil(100/t.ckEvery)+' pontos de recuperação previstos; intervalo maior perde mais progresso em falha, menor limita a perda. Nenhuma influência direta na nota estável.',alts:[]},
    {id:'where',n:'Origem da computação',color:'#91b6bd',detail:'Servidores próprios, nuvem ou ambos afetam VRAM, vazão, comunicação e custos, não a nota de treino estável.',alts:[],op:['where',t.where==='own'?'cloud':'own']},
    {id:'identity',n:'Nome e identidade visual',color:'#aeb3bf',detail:'Nome, símbolo e cor são identidade comercial. Não alteram qualidade, velocidade, memória ou risco.',alts:[]},
  ];
  const rate=(x,est)=>est.fits&&Number.isFinite(est.hrs)?1-Math.pow(1-divergenceRisk(S,x),Math.ceil(est.hrs)):null;
  const comparisons=refs.map(({alts,op,...x})=>{
    const alternatives=alts.map(a=>{const val=predict(score(S,a.t)).value,delta=val-base;return {label:a.label,value:val,delta};});
    let operational=null;
    if(op){const changed={...o,[op[0]]:op[1]},t2=trainingInputs(S,changed),e2=trainingEstimate(S,changed,t.tok);operational={label:op[0]==='where'?whereLabel[op[1]]:op[0]==='prec'?String(op[1]).toUpperCase():String(op[1])+' sequências',hours:finite(e2.hrs),mem:e2.mem,risk:rate(t2,e2),comm:e2.pool.comm,pflops:e2.pool.eff*e2.factor/1e15};}
    if(x.id==='context'){const changed={...o,ctx:ctxs[1]!==sp.ctx?ctxs[1]:ctxs[0]},e2=trainingEstimate(S,changed,t.tok);operational={label:fmt(changed.ctx)+' mil tokens',hours:finite(e2.hrs),mem:e2.mem,risk:rate(trainingInputs(S,changed),e2),comm:e2.pool.comm,pflops:e2.pool.eff*e2.factor/1e15};}
    const weight=Math.max(0,...alternatives.map(a=>Math.abs(a.delta)));
    return {...x,alternatives,operational,sensitivity:weight};
  });
  const total=comparisons.reduce((a,x)=>a+x.sensitivity,0);
  return comparisons.map(x=>({...x,weight:total?x.sensitivity/total:0}));
};
export function trainingForecast(S,o) {
  const level=forecastLevel(S);
  if(!level)return {locked:true,next:FORECAST_LEVELS[0]};
  const t=trainingInputs(S,o), next=FORECAST_LEVELS[FORECAST_LEVELS.findIndex(x=>x.id===level.id)+1]||null;
  if(!t.tok||!PURPOSE[t.sp.purpose]||!ARCH[t.sp.arch])return {level,next,empty:true};
  const {s,L}=trainingOutcome(S,t), base=overallBenchmark(s);
  const bias=((Math.imul((S.seed||1)^0x45d9f3b,0x45d9f3b)>>>0)/4294967295*2-1)*level.margin*.45;
  const predict=v=>range(clamp(v*(1+bias),0,100),level.margin);
  const overall=predict(base), domains=Object.fromEntries(Object.entries(s).map(([key,v])=>[key,v>0?predict(v):null]));
  const e=trainingEstimate(S,o,t.tok), p=divergenceRisk(S,t), estimatedHours=e.fits&&Number.isFinite(e.hrs)?Math.ceil(e.hrs):null;
  const risk=estimatedHours===null?null:1-Math.pow(1-p,estimatedHours);
  const req=trainingTechRequirements(o).filter(id=>!has(S,id)),purpose=PURPOSE[t.sp.purpose];
  const needMedia=!!purpose.media&&!t.ds.some(d=>(d.mix?.[purpose.mod]||0)>0);
  const reasons=[...req.map(id=>'Pesquisa: '+id),...(needMedia?['Dados da modalidade ausentes']:[]),...(!e.fits||!e.pool.raw?['GPUs ou VRAM insuficientes']:[])];
  return {level,next,overall,domains,factors:factors(S,t,overall.value,predict,o,e),loss:L.va,context:t.sp.ctx,precision:t.prec,batch:t.batch,checkpoint:t.ckEvery,where:t.where,hours:estimatedHours,comm:e.pool.comm,pflops:e.pool.eff*e.factor/1e15,mem:e.mem,risk,feasible:!reasons.length,reasons,needMedia,req,inputs:t};
}
