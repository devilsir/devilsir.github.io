import { DK } from '../data/models.js';
import { no, yes } from './core.js';

export const familyName=name=>'name:'+String(name||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
const labelKey=v=>String(v||'').trim().toLocaleLowerCase('pt-BR');
const versionNumber=v=>{const m=/^v(\d+)$/i.exec(String(v||'').trim());return m?Math.min(1000000000,Number(m[1])):0;};
const familyModels=(S,name)=>S.models.filter(m=>familyName(m.n)===familyName(name));
const labels=m=>[m.ver,...(m.vers||[]).map(v=>v.ver)];
const sameTraining=(a,b)=>a.train&&a.train===b.train&&!a.derivedFrom&&!b.derivedFrom&&!a.stage?.includes('destilado')&&!b.stage?.includes('destilado')&&a.p===b.p&&DK.every(k=>(a.s?.[k]||0)===(b.s?.[k]||0));
const chronology=m=>Math.max(Number.isFinite(m.born)?m.born:-1,Number.isFinite(m.versionAt)?m.versionAt:-1);
export function ownModelsNewest(S){
 return (S.models||[]).map((m,i)=>({m,i})).sort((a,b)=>chronology(b.m)-chronology(a.m)||b.i-a.i).map(x=>x.m);
}
export function ownModelRetired(m){
 if(m.published)return false;
 if(typeof m.retired==='boolean')return m.retired;
 return Number.isFinite(m.pubAt)&&(!m.derivedFrom||m.pubAt>(m.born??Infinity));
}
function remember(S,name,n){
  const c=S.modelVersionCounters||={},key=familyName(name);c[key]=Math.max(c[key]||0,n);S.modelVersionCounters=c;
}
export function nextModelVersion(S,name){
  let n=S.modelVersionCounters?.[familyName(name)]||0;
  for(const m of familyModels(S,name))n=Math.max(n,m.versionSeq||0,...labels(m).map(versionNumber));
  n++;remember(S,name,n);return {ver:'v'+n,versionSeq:n};
}
function relabel(S,m,label){
  const old=m.ver;if(old===label)return;
  const wasEvaluated=m.evalOk===old;
  for(const e of m.evals||[])if(e.ver===old)e.ver=label;
  if(wasEvaluated)m.evalOk=label;
  for(const r of S.modelAudits||[])if(r.mid===m.id&&r.version===old)r.version=label;
  for(const r of S.benchmarks||[])for(const row of r.rows||[])if(row.id==='own:'+m.id&&row.n===m.n+' '+old){row.n=m.n+' '+label;delete row.label;}
  m.ver=label;remember(S,m.n,Math.max(m.versionSeq||0,versionNumber(old),versionNumber(label)));
  m.versionSeq=Math.max(m.versionSeq||0,versionNumber(old),versionNumber(label),1);
}
export function renameModelVersion(S,id,value){
  const m=S.models.find(x=>x.id===id), label=String(value??'').trim();
  if(!m)return no('Modelo inexistente.');
  if(!label||label.length>24||/[\u0000-\u001f\u007f]/.test(label))return no('Use um nome de versão de 1 a 24 caracteres.');
  if(labelKey(label)!==labelKey(m.ver)&&familyModels(S,m.n).some(x=>(x===m?(x.vers||[]).map(v=>v.ver):labels(x)).some(v=>labelKey(v)===labelKey(label))))return no('Esta versão já existe para o mesmo nome de modelo.');
  relabel(S,m,label);return yes('Versão renomeada: '+m.n+' '+m.ver+'.');
}
export function ensureUniqueCurrentVersion(S,m){
  const collision=familyModels(S,m.n).find(x=>x!==m&&labelKey(x.ver)===labelKey(m.ver)&&!sameTraining(x,m));
  if(collision){const v=nextModelVersion(S,m.n);relabel(S,m,v.ver);m.versionSeq=v.versionSeq;}
  else remember(S,m.n,Math.max(m.versionSeq||0,versionNumber(m.ver),1));
}
export function migrateModelVersions(S){
  if(!Array.isArray(S.models))return;
  for(const m of S.models){
    m.ver ||= 'v1';
    m.retired=ownModelRetired(m);
    m.versionSeq=Math.max(m.versionSeq||0,1,...labels(m).map(versionNumber));
    remember(S,m.n,m.versionSeq);
  }
  const seen=new Map();
  for(const m of [...S.models].sort((a,b)=>(a.born??0)-(b.born??0))){
    const key=familyName(m.n)+'\u0000'+labelKey(m.ver),prior=seen.get(key);
    if(prior&&!sameTraining(prior,m)){
      const v=nextModelVersion(S,m.n);relabel(S,m,v.ver);m.versionSeq=v.versionSeq;
      seen.set(familyName(m.n)+'\u0000'+labelKey(m.ver),m);
    }else if(!prior)seen.set(key,m);
  }
}
