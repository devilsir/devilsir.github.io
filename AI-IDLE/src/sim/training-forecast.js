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
const factors = (S,t,base,predict) => {
  const refs=[
    {id:'capacity',n:'Parâmetros e arquitetura',color:'#a99bf5',ref:'1 B de parâmetros densos, mesma finalidade',t:{...t,sp:{...t.sp,p:1,a:1,arch:'denso'}},detail:fmt(t.sp.p)+' B totais · '+fmt(t.sp.a)+' B ativos · '+ARCH[t.sp.arch].n},
    {id:'volume',n:'Volume de dados',color:'#7ec8e3',ref:'1 bilhão de tokens brutos, mesma proporção de únicos',t:{...t,tok:1,uniqueTok:t.uniqueTok/t.tok},detail:fmt(t.tok)+' B brutos · '+fmt(t.uniqueTok)+' B únicos'},
    {id:'quality',n:'Qualidade e duplicatas',color:'#70d9a5',ref:'qualidade 50%, 25% de duplicatas e sem dados sintéticos ou risco jurídico',t:{...t,q:.5,dup:.25,uniqueTok:t.tok*.75,synth:0,risk:0},detail:'Qualidade '+fmt(t.q*100)+'% · repetição '+fmt(t.dup*100)+'% · sintéticos '+fmt(t.synth*100)+'% · risco jurídico '+fmt(t.risk*100)+'%'},
    {id:'purpose',n:'Finalidade e mistura de dados',color:'#f2b35d',ref:'assistente geral, fontes distribuídas igualmente entre os oito domínios gerais',t:{...t,sp:{...t.sp,purpose:'geral'},mix:Object.fromEntries(BENCHMARK_GENERAL.map(k=>[k,1/8]))},detail:PURPOSE[t.sp.purpose].n+' · '+t.ds.length+' conjunto(s)'},
    {id:'epochs',n:'Épocas',color:'#ee8fa1',ref:'uma época, mesmos dados',t:{...t,epochs:1},detail:fmt(t.epochs)+' passagem(ns) pelos dados'},
    {id:'lr',n:'Taxa de aprendizado',color:'#8da8ff',ref:'taxa de referência 3 × 10⁻⁴',t:{...t,lr:3},detail:fmt(t.lr)+' × 10⁻⁴'},
  ].map(({t:alternate,...x})=>{const reference=predict(score(S,alternate)).value;return {...x,reference,delta:base-reference};});
  const weight=refs.reduce((a,b)=>a+Math.abs(b.delta),0);
  return refs.map(x=>({...x,weight:weight?Math.abs(x.delta)/weight:0}));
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
  return {level,next,overall,domains,factors:factors(S,t,overall.value,predict),loss:L.va,context:t.sp.ctx,precision:t.prec,batch:t.batch,checkpoint:t.ckEvery,where:t.where,hours:estimatedHours,comm:e.pool.comm,mem:e.mem,risk,feasible:!reasons.length,reasons,needMedia,req,inputs:t};
}
