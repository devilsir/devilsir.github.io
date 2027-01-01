import { MODELS, VENDORS, DK } from '../data/models.js';
import { now, day, clamp, sum, note, can, post, yes, no } from './core.js';
import { costPerTask } from './lab.js';
import { hosting } from './compute.js';

const general = ['ling','cod','mat','cie','tra','fac','rob','seg'];
const average = (s, keys) => { const v=keys.map(k=>s[k]).filter(x=>Number.isFinite(x)&&x>0);return v.length?sum(v,x=>x)/v.length:null; };
export const benchmarkScores = (S, includePrivate = false) => {
  const entries=MODELS.filter(m=>m.t<=now(S)).map(m=>({id:'mkt:'+m.id,n:m.n,company:VENDORS[m.v]?.n||m.v,s:m.s,cost:m.pin!=null?(m.pin*4+m.pout)/1000:null,speed:m.tps||null,own:false}));
  const H=hosting(S);
  for(const m of S.models.filter(m=>m.published||includePrivate))entries.push({id:'own:'+m.id,n:m.n+' '+m.ver,company:S.company.name,s:m.s,cost:costPerTask(S,m),speed:H['own:'+m.id]?.single||null,own:true,private:!m.published});
  return entries.map(e=>{const scores=Object.fromEntries(DK.map(k=>[k,e.s[k]>0?clamp(e.s[k],0,100):null]));return {...e,s:undefined,scores,overall:average(scores,general)};}).sort((a,b)=>(b.overall??-1)-(a.overall??-1)||a.n.localeCompare(b.n));
};
export function runBenchmark(S, reason='periódico', internal=false) {
  if(internal){if(!can(S,1200))return no('Caixa insuficiente.');post(S,'pesquisa',-1200);}
  const rows=benchmarkScores(S,internal), report={hour:S.hour,reason,internal,rows};
  const list=S.benchmarks||=[];list.unshift(report);if(list.length>24)list.length=24;S.benchmarks=list;
  const top=rows[0],best=rows.find(r=>r.own);
  note(S,'info',`Benchmark ${internal?'interno':'do mercado'}: ${top?.n||'sem modelos'} lidera a avaliação geral${best?`; seu melhor modelo: ${best.n} (posição ${rows.indexOf(best)+1})`:''}.`,'mercado',{tab:'Benchmarks'});
  return yes('Avaliação comparativa concluída.',{report});
}
export function dailyBenchmarks(S){
  const market=MODELS.filter(m=>m.t<=now(S)).map(m=>m.id).join('|'), b=S.benchmarkClock ||= {market:'',day:-28};
  if(b.market!==market||day(S)-b.day>=28){const launched=b.market&&b.market!==market;b.market=market;b.day=day(S);runBenchmark(S,launched?'novos modelos no mercado':'avaliação periódica');}
}
