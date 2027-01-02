import {sandboxFlag} from './sandbox.js';
import { MODELS, MODEL, LIC } from '../data/models.js';
import { now, note } from './core.js';

const familyGroups={
 gpt:['gpt35','gpt4','gpt4o','gpt5','gpt6','gpt63'],
 sonnet:['claude1','claude2','claude3','claude35','claude4','sonnet56'],
 opus:['opus45','opus56'],
 gemini:['gemini1','gemini25','gemini3','gemini4','helium'],
 llama:['llama1','llama2_70','llama2_7','llama31_405','llama31_8','llama4s'],
 grok:['grok1','grok3'],
 qwen:['qwen25_32','qwen3_30','qwen4'],
 deepseekV:['dsv3','dsv41'],
 mistral:['mistral7','mistrals3']
};
const group=Object.fromEntries(Object.entries(familyGroups).flatMap(([k,ids])=>ids.map(id=>[id,k])));
export const modelFamily=m=>m.family||group[m.id]||m.v+':'+m.id;
const cache=new Map();
export function catalogAt(time){
 const key=Math.floor(time/864e5);if(cache.has(key))return cache.get(key);
 const released=MODELS.filter(m=>m.t<=time),dates=new Map();
 for(const m of released){
  const f=modelFamily(m),a=dates.get(f)||[];
  if(!a.includes(m.t))a.push(m.t);
  dates.set(f,a);
 }
 for(const a of dates.values())a.sort((a,b)=>b-a);
 const active=released.filter(m=>dates.get(modelFamily(m)).slice(0,2).includes(m.t));
 if(cache.size>512)cache.clear();cache.set(key,active);return active;
}
export const activeCatalog=S=>sandboxFlag(S,'allModels')?MODELS:catalogAt(now(S));
export const modelActive=(S,id)=>activeCatalog(S).some(m=>m.id===id);
export const historicalRetired=(S,id)=>!!MODEL[id]&&MODEL[id].t<=now(S)&&!catalogAt(now(S)).some(m=>m.id===id);
export const modelRetired=(S,id)=>!sandboxFlag(S,'allModels')&&historicalRetired(S,id);
export const archivedCatalog=S=>MODELS.filter(m=>historicalRetired(S,m.id));
const refId=ref=>typeof ref==='string'&&ref.startsWith('mkt:')?ref.slice(4):null;
export function localWeights(S,id){
 const m=MODEL[id];
 return Boolean(m?.p&&LIC[m.lic]?.host&&[...S.sites.flatMap(s=>s.servers),...S.cloud].some(v=>v.role==='inf'&&v.model==='mkt:'+id));
}
export function marketRefError(S,ref,{local=false}={}){
 const id=refId(ref);if(!id)return '';
 if(!MODEL[id]||!sandboxFlag(S,'allModels')&&MODEL[id].t>now(S))return 'Modelo ainda não lançado.';
 if(modelRetired(S,id)&&!(local&&localWeights(S,id)))return 'Modelo descontinuado. Escolha uma das versões atuais.';
 return '';
}
export function syncModelLifecycle(S){
 if(sandboxFlag(S,'allModels'))return;
 const d=Math.floor(now(S)/864e5);if(S._retiredDay===d)return;S._retiredDay=d;
 const archived=archivedCatalog(S),initial=!Array.isArray(S.retiredModels),seen=new Set(S.retiredModels||[]);
 for(const m of archived){
  if(seen.has(m.id))continue;
  const refs=[...S.agents,...S.products].filter(v=>v.ref==='mkt:'+m.id);
  const replacements=activeCatalog(S).filter(v=>modelFamily(v)===modelFamily(m)&&v.pin).sort((a,b)=>b.t-a.t);
  if(initial&&!refs.length){seen.add(m.id);continue;}
  const affected=refs.filter(v=>!localWeights(S,m.id));
  note(S,affected.length?'alerta':'info',m.n+' descontinuado no mercado.'+(affected.length?' '+affected.length+' agente(s)/produto(s) precisam trocar de modelo.':'')+(replacements.length?' Versão atual: '+replacements[0].n+'.':''),'modelos',{tab:'Mercado'});
  seen.add(m.id);
 }
 S.retiredModels=[...seen];
}
