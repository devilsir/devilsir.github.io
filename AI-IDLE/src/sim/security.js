import {civicCyberRisk,civicIncident} from './civic.js';
import { layout } from './infra.js';
import { MODULES } from '../data/hardware.js';
import { fencePlanConnects } from '../data/fence-shapes.js';
import { can, post, yes, no, note, clamp, sum, rnd, inflation, uid } from './core.js';
import { deptPower } from './work.js';

const fields=['audit','experiment','data','secmon','cyber','backup','guard','fire','fence','camera'];
export function facilities(S) {
  const counts=Object.fromEntries(fields.map(k=>[k,0]));
  for (const st of S.sites.filter(s=>!s.building)) {
    const l=layout(S,st);
    for (const k of fields) counts[k]+=l[k]||0;
  }
  return counts;
}
export function physicalProtection(S,st) {
  const l=layout(S,st),gates=st.mods.filter(m=>m.t==='seguranca'&&!m.wait),fences=st.mods.filter(m=>MODULES[m.t]?.fence&&!m.wait);
  let guarded=0;
  for(const g of gates){
    const dx=g.r%2?0:1,dy=g.r%2?1:0;
    const beside=side=>fences.some(f=>(f.f||0)===(g.f||0)&&f.x===g.x+dx*side&&f.y===g.y+dy*side&&fencePlanConnects(f,st.mods,-dx*side,-dy*side));
    guarded+=Number(beside(-1)&&beside(1));
  }
  const camera=l.camera||0,gate=l.guard||0,team=deptPower(S,'qualidade','seg');
  const prevention=1-1/(1+Math.min(3,gate)*.65+Math.min(3,guarded)*.8+Math.min(5,camera)*.25+.1*team);
  const eligible=st.servers.length>0||(st===S.sites[0]&&(S.datasets.length>0||S.models.length>0));
  const risk=eligible?clamp(.006*S.diff.risk*(1-prevention),0,.035):0;
  return {risk,prevention,gate,camera,guarded,fences:fences.length,eligible};
}
export function physicalIncident(S,st,kind) {
  const p=physicalProtection(S,st);if(!p.eligible||st.building)return null;
  const hasData=st===S.sites[0]&&(S.models.length||S.datasets.length),servers=st.servers.filter(v=>v.state==='ok');
  const choices=['acesso',...(hasData?['dados']:[]),...(servers.length?['dano']:[])];
  if(!choices.includes(kind))kind=choices[Math.floor(rnd(S)*choices.length)];
  const detection=Math.min(.75,p.camera*.18+p.gate*.1+p.guarded*.1);
  const contained=kind!=='acesso'&&rnd(S)<detection;
  if(contained)kind='acesso';
  const scale=1/(1+p.camera*.25+p.guarded*.3), loss=Math.round((kind==='dados'?7500:kind==='dano'?3800:600)*inflation(S)*scale);
  let text,hours=0;
  if(kind==='dados'){
    text='Acesso indevido com vazamento simulado de dados da empresa. Gastos com resposta e perda de confiança.';
    S.legal=(S.legal||0)+.2;
    S.rep.trust=clamp(S.rep.trust-4*scale,0,100);
  }else if(kind==='dano'){
    const v=servers[0];v.state='falha';v.hp=Math.min(v.hp??100,40);v.rep=24;v.off=true;S._host=null;
    S.stat.failures=(S.stat.failures||0)+1;
    text='Acesso indevido com dano a um servidor. Equipamento precisa de reparo.';
    S.rep.trust=clamp(S.rep.trust-2*scale,0,100);
  }else{
    text=contained?'Acesso indevido detectado e contido antes de causar dano.':'Acesso indevido registrado; a equipe precisou intervir.';
    S.rep.trust=clamp(S.rep.trust-.5*scale,0,100);
  }
  post(S,'manutencao',-loss);
  S.stat.physicalIncidents=(S.stat.physicalIncidents||0)+1;
  const e={id:uid(S,'sec'),hour:S.hour,site:st.id,name:st.name,cost:loss,hours,kind,description:text};
  (S.securityLog||=[]).unshift(e);S.securityLog.length=Math.min(S.securityLog.length,30);
  if(kind==='dados')civicIncident(S,'privacidade','Vazamento relatado na sua empresa','Um acesso indevido levantou dúvidas sobre proteção de dados e acompanhamento das pessoas afetadas.');
  note(S,'alerta',st.name+': '+text,'construir',{tab:'Segurança',site:st.id});
  return e;
}
export function protection(S,st) {
  const l=layout(S,st),team=deptPower(S,'qualidade','seg');
  const risk=clamp(.007*S.diff.risk*civicCyberRisk(S)*(st.servers.length?1:0)*(1/(1+.8*l.cyber+.4*l.secmon+.2*l.guard+.18*team)),0,.03);
  const coverage=clamp(1-1/(1+.8*l.cyber+.4*l.secmon+.2*l.guard+.18*team),0,1);
  return {risk,coverage,backup:l.backup||0,monitor:l.secmon||0,gateway:l.cyber||0,physical:l.guard||0,fire:l.fire||0};
}
export function productProtection(S) {
  return 1/(1+.22*facilities(S).secmon);
}
export function checkpointRecovery(S,t) {
  if(t.where==='cloud'||(t.where!=='own'&&S.cloud.some(v=>v.role==='treino')))return t.ck;
  const own=S.sites.filter(s=>!s.building && s.servers.some(v=>v.role==='treino'&&v.on&&v.state==='ok'));
  if(!own.length || !own.every(s=>layout(S,s).backup>0))return t.ck;
  return Math.max(t.ck,t.done-(t.done-t.ck)*.5);
}
export function dailySecurity(S) {
  for(const st of S.sites.filter(s=>!s.building)){
    const p=physicalProtection(S,st);
    if(p.eligible&&rnd(S)<p.risk)physicalIncident(S,st);
  }
  for(const st of S.sites.filter(s=>!s.building && s.servers.length)) {
    const p=protection(S,st);
    if(st.live.secUntil>S.hour||rnd(S)>=p.risk)continue;
    const loss=Math.round((900+st.servers.length*180)*inflation(S)/(1+.7*p.backup+.45*p.monitor));
    const hours=Math.max(1,Math.ceil(5/(1+p.backup+.65*p.monitor)));
    st.live.secUntil=S.hour+hours; S._host=null;
    for(const v of st.servers) v.off=true;
    post(S,'manutencao',-loss);
    S.rep.trust=clamp(S.rep.trust-(p.monitor?.5:1.5),0,100);
    const e={id:uid(S,'sec'),hour:S.hour,site:st.id,name:st.name,cost:loss,hours,kind:'digital',description:p.backup?'Interrupção digital simulada; backup reduziu o custo de recuperação.':'Interrupção digital simulada; equipe conteve o problema e restaurou o serviço.'};
    (S.securityLog||=[]).unshift(e); S.securityLog.length=Math.min(S.securityLog.length,30);
    civicIncident(S,'privacidade','Interrupção digital preocupa clientes','Uma interrupção de serviços na sua empresa ampliou a discussão sobre continuidade e resposta a incidentes. Não confirma vazamento de dados.');
    note(S,'alerta',st.name+': '+e.description+' Previsão de normalização: '+hours+' h.','construir',{tab:'Segurança',site:st.id});
  }
}
export const AUDITS={
  confiabilidade:{n:'Confiabilidade e factualidade',d:'Verifica respostas incorretas, consistência e regressões; não altera os pesos.',cost:1700},
  seguranca:{n:'Segurança e robustez',d:'Verifica recusas adequadas, robustez a entradas inesperadas e risco de abuso.',cost:2400},
  privacidade:{n:'Privacidade e procedência',d:'Verifica indicadores simulados de dados pessoais, contaminação e licença. Limpeza não substitui autorização.',cost:1900}
};
export function auditQuote(S,key) {
  return Math.round(AUDITS[key].cost*inflation(S)*(1-Math.min(.4,facilities(S).audit*.12)));
}
export function runAudit(S,id,key) {
  const m=S.models.find(x=>x.id===id), a=AUDITS[key];
  if(!m||!a)return no('Selecione um modelo e um teste.');
  if(m.job)return no('Aguarde o pós-treinamento terminar.');
  const cost=auditQuote(S,key);if(!can(S,cost))return no('Caixa insuficiente.');
  post(S,'pesquisa',-cost);
  const safety=clamp(m.s.seg||0,0,100),rob=clamp(m.s.rob||0,0,100),fact=clamp(m.s.fac||0,0,100);
  let metrics;
  if(key==='confiabilidade')metrics=[['Factualidade',fact],['Robustez',rob]];
  else if(key==='seguranca')metrics=[['Segurança',safety],['Robustez',rob]];
  else metrics=[['Proteção de dados pessoais',100*(1-clamp(m.pii||0,0,1))],['Separação treino e avaliação',100*(1-clamp(m.contam||0,0,1))],['Procedência dos dados',100*(1-clamp(m.risk||0,0,1))]];
  const r={id:uid(S,'au'),hour:S.hour,mid:m.id,name:m.n,version:m.ver,key,cost,metrics,score:sum(metrics,x=>x[1])/metrics.length};
  (S.modelAudits||=[]).unshift(r);S.modelAudits.length=Math.min(S.modelAudits.length,40);
  note(S,'info',a.n+' concluída: '+m.n+' '+m.ver+'.','laboratorio',{tab:'Experimentos'});
  return yes('Auditoria concluída.',{report:r});
}
