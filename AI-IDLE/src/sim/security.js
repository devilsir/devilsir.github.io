import { layout } from './infra.js';
import { can, post, yes, no, note, clamp, sum, rnd, inflation, uid } from './core.js';
import { deptPower } from './work.js';

const fields=['audit','experiment','data','secmon','cyber','backup','guard','fire'];
export function facilities(S) {
  const counts=Object.fromEntries(fields.map(k=>[k,0]));
  for (const st of S.sites.filter(s=>!s.building)) {
    const l=layout(S,st);
    for (const k of fields) counts[k]+=l[k]||0;
  }
  return counts;
}
export function protection(S,st) {
  const l=layout(S,st),team=deptPower(S,'qualidade','seg');
  const risk=clamp(.007*S.diff.risk*(st.servers.length?1:0)*(1/(1+.8*l.cyber+.4*l.secmon+.2*l.guard+.18*team)),0,.03);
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
  for(const st of S.sites.filter(s=>!s.building && s.servers.length)) {
    const p=protection(S,st);
    if(st.live.secUntil>S.hour||rnd(S)>=p.risk)continue;
    const loss=Math.round((900+st.servers.length*180)*inflation(S)/(1+.7*p.backup+.45*p.monitor));
    const hours=Math.max(1,Math.ceil(5/(1+p.backup+.65*p.monitor)));
    st.live.secUntil=S.hour+hours; S._host=null;
    for(const v of st.servers) v.off=true;
    post(S,'manutencao',-loss);
    S.rep.trust=clamp(S.rep.trust-(p.monitor?.5:1.5),0,100);
    const e={id:uid(S,'sec'),hour:S.hour,site:st.id,name:st.name,cost:loss,hours,description:p.backup?'Interrupção digital simulada; backup reduziu o custo de recuperação.':'Interrupção digital simulada; equipe conteve o problema e restaurou o serviço.'};
    (S.securityLog||=[]).unshift(e); S.securityLog.length=Math.min(S.securityLog.length,30);
    note(S,'alerta',st.name+': '+e.description+' Previsão de normalização: '+hours+' h.','construir',{tab:'Segurança'});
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
