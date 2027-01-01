import {timeAt,DAY_MS} from './calendar.js';
import {PRODUCTS} from '../data/market.js';
import {can,post,yes,no,note,uid,clamp,inflation,emit} from './core.js';

export const CIVIC_TOPICS={
 privacidade:{n:'Privacidade e segurança',policy:'privacy',voices:[['Organização de consumidores','Quero saber que dados são coletados e como posso exercer meus direitos.','cautela'],['Equipe de segurança','Investir em prevenção, resposta e controles custa menos do que perder a confiança.','apoio'],['Empresa compradora','Quero soluções úteis, mas preciso de garantias e auditoria.','dialogo']]},
 vigilancia:{n:'Vigilância e direitos',policy:'civil',voices:[['Grupo de direitos digitais','Tecnologia não deve retirar das pessoas o direito à explicação e à contestação.','cautela'],['Comunidade local','Queremos segurança sem discriminação nem coleta desnecessária de dados.','dialogo'],['Representante de serviços públicos','Ferramentas podem ajudar tarefas legítimas se houver fiscalização independente.','apoio']]},
 slop:{n:'Redes sociais e IA slop',policy:'provenance',voices:[['Criadora independente','Conteúdo repetitivo de baixa qualidade sufoca quem dedica tempo a uma obra.','cautela'],['Estudante','Uso IA para aprender e criar; rotular a origem não significa proibir toda geração.','apoio'],['Moderadora de conteúdo','Precisamos de canais de denúncia, procedência e revisão das regras.','dialogo']]},
 criadores:{n:'Autoria e direitos dos criadores',policy:'provenance',voices:[['Associação de artistas','Consentimento e remuneração não podem ser ignorados.','cautela'],['Designer','Ferramentas podem ampliar criatividade e acessibilidade quando usadas com autorização.','apoio'],['Produtora cultural','Licenças claras e atribuição facilitam investimentos.','dialogo']]},
 trabalho:{n:'Trabalho e benefícios',policy:'human',voices:[['Sindicato','A produtividade deve vir acompanhada de formação e condições dignas.','cautela'],['Profissional','Quero usar IA para reduzir tarefas repetitivas e manter autonomia.','apoio'],['Empresa cliente','Ganhos de eficiência precisam preservar o atendimento e a qualidade.','dialogo']]},
 civil:{n:'Proteção de civis e responsabilidade',policy:'civil',voices:[['Organização humanitária','A vida civil e os serviços essenciais não podem ser tratados como variáveis comerciais.','cautela'],['Pesquisadora','Ferramentas de tradução, educação e pesquisa podem apoiar pessoas em crises.','apoio'],['Observador de direitos humanos','Avaliação independente, limites de uso e responsabilidade humana são essenciais.','dialogo']]},
 ciencia:{n:'Ciência, medicina e evidência',policy:'science',voices:[['Pesquisadora','Previsões de IA levantam hipóteses que precisam de validação independente.','apoio'],['Profissional de saúde','Nenhum resultado de modelo substitui avaliação clínica nem consentimento.','cautela'],['Associação de pacientes','Queremos acesso equitativo a avanços e proteção dos dados sensíveis.','dialogo']]},
 matematica:{n:'Matemática e pesquisa',policy:'science',voices:[['Matemático','Provas verificáveis importam mais do que números de benchmark.','apoio'],['Professora','A resposta pronta não substitui aprendizagem, raciocínio e explicação.','cautela'],['Laboratório universitário','Compartilhar métodos que podem ser reproduzidos é útil para todos.','dialogo']]},
};
export const CIVIC_POLICIES={
 privacy:{n:'Privacidade e resposta a incidentes',cost:100,d:'Minimização de dados, auditoria e plano de resposta. Reduz risco de incidentes ligados a produtos e de sanções simuladas, sem eliminar vulnerabilidades.'},
 provenance:{n:'Procedência e direitos de criadores',cost:85,d:'Rótulos de origem, revisão de licenças e canais de reclamação. Produtos de mídia sofrem menos boicotes e ganham confiança. Não autoriza dados de terceiros.'},
 human:{n:'Formação e supervisão humana',cost:95,d:'Acompanha profissionais, formação e supervisão. Favorece adesão aos produtos de automação e de educação e reduz incidentes de produtos.'},
 civil:{n:'Governança de uso civil e direitos',cost:65,d:'Cláusulas de uso responsável, revisão de riscos e canais de contestação. Favorece produtos legítimos sensíveis à privacidade e diálogo sobre direitos.'},
 science:{n:'Pesquisa aberta e validação',cost:90,d:'Apoio à colaboração científica e a avaliação por especialistas. Favorece pesquisa e educação; não é certificação clínica.'},
};
export function civicState(S){const d=S.civic??={policies:{},cases:[],lastFine:-10000};d.policies??={};d.cases??=[];d.lastFine??=-10000;return d;}
const current=(S,k)=>!!S.civic?.policies?.[k];
const reg=S=>S.society[S.company.region]?.groups||{};
const publicTrust=(S,val)=>{S.rep.trust=clamp(S.rep.trust+val,0,100);};
const transparency=(S,val)=>{S.rep.transp=clamp(S.rep.transp+val,0,100);};
const effect=(S,k,v)=>{if(reg(S)[k])reg(S)[k].tmp=clamp(reg(S)[k].tmp+v,-20,20);};
export function civicCost(S,k){return Math.round(CIVIC_POLICIES[k].cost*inflation(S)*(1+Math.min(4,(S.stat.users||0)/50000)));}
export function civicPolicy(S,k,on){if(!CIVIC_POLICIES[k])return no('Política inválida.');if(on&&!can(S,civicCost(S,k)))return no('Caixa insuficiente para o custo diário.');civicState(S).policies[k]=Boolean(on);return yes(on?'Política ativada; custo cobrado por dia.':'Política encerrada.');}
export function civicNews(S,n,topic){
 const T=CIVIC_TOPICS[topic];if(!T)return;const d=civicState(S);if(d.cases.some(c=>c.news===n.id))return;
 const active=d.cases.filter(c=>c.status==='pendente');
 if(active.length>=4){active.at(-1).status='arquivado';}
 const c={id:uid(S,'civ'),news:n.id,topic,headline:n.t,h:S.hour,until:S.hour+30*24,status:'pendente',kind:n.kind,src:n.src||null,voices:T.voices.map(v=>[...v])};
 d.cases.unshift(c);d.cases.length=Math.min(70,d.cases.length);
 note(S,'info','Novo debate social: '+T.n,'sociedade',{tab:'Debates'});
}
export function civicIncident(S,topic,title,description){
 if(!CIVIC_TOPICS[topic])return;
 const d=civicState(S);if(d.cases.some(c=>c.topic===topic&&timeAt(S,c.h)+14*DAY_MS>timeAt(S)&&c.news.startsWith('case_')))return;
 const n={id:uid(S,'case_'),h:S.hour,t:title,f:description,c:'A opinião pública pede investigação, comunicação clara e medidas proporcionais ao risco.',kind:'ficcao',ethics:topic,areas:['segurança','sociedade']};
 S.news.unshift(n);S.news.length=Math.min(120,S.news.length);
 civicNews(S,n,topic);emit('news',n);note(S,'alerta','Notícia: '+title,'noticias');
}
export const civicQuote=(S,c)=>Math.round((c.topic==='ciencia'||c.topic==='matematica'?3500:2400)*inflation(S)*(1+Math.min(3,(S.stat.users||0)/80000)));
export function civicRespond(S,id,choice){
 const c=civicState(S).cases.find(x=>x.id===id);if(!c||c.status!=='pendente'||c.until<=S.hour)return no('Debate encerrado.');
 const T=CIVIC_TOPICS[c.topic],policy=T.policy, cost=civicQuote(S,c);
 if(!['investir','dialogar','acompanhar'].includes(choice))return no('Resposta inválida.');
 if(choice==='investir'){
  if(!can(S,cost))return no('Caixa insuficiente.');
  post(S,'social',-cost);c.boostUntil=S.hour+60*24;c.choice=choice;
  transparency(S,1.5);publicTrust(S,1.4);
  if(policy==='provenance')effect(S,'artistas',5);
  if(policy==='human')effect(S,'trabalhadores',5);
  if(policy==='privacy'||policy==='civil')effect(S,'reguladores',5);
  if(policy==='science')effect(S,'pesquisadores',5);
 }else if(choice==='dialogar'){c.choice=choice;transparency(S,.4);effect(S,'comunidade',2);}
 else {c.choice=choice;}
 c.status='respondido';c.responded=S.hour;
 return yes(choice==='investir'?'Plano financiado. Benefício específico por 60 dias; não corrige pesos nem substitui conformidade.':choice==='dialogar'?'Diálogo registrado; não substitui ações materiais.':'Debate acompanhado sem mudanças operacionais.');
}
const relevant=(k,p)=>{
 const P=PRODUCTS[p.kind]||{};
 return k==='privacy'?(P.priv||P.art||P.kind==='api') : k==='provenance'?P.art : k==='human'?(P.job||p.kind==='tutor'||p.kind==='copiloto') : k==='civil'?(P.priv||P.kind==='api') : k==='science'?['pesquisa','tutor'].includes(p.kind):false;
};
const boosted=(S,k)=>!!S.civic?.cases?.some(c=>CIVIC_TOPICS[c.topic]?.policy===k&&c.boostUntil>S.hour);
export function civicDemand(S,p){
 let delta=0;
 for(const k of Object.keys(CIVIC_POLICIES))if(relevant(k,p)){if(current(S,k))delta+=.025;if(boosted(S,k))delta+=.04;}
 const d=S.civic?.cases||[];
 for(const k of Object.keys(CIVIC_POLICIES))if(relevant(k,p)&&!current(S,k)&&!boosted(S,k)&&d.some(c=>CIVIC_TOPICS[c.topic]?.policy===k&&timeAt(S,c.h)+40*DAY_MS>timeAt(S)&&c.status!=='arquivado'&&!['ciencia','matematica'].includes(c.topic)))delta-=.035;
 return clamp(1+delta,.88,1.16);
}
export function civicProductRisk(S,p){
 let factor=1;
 if(current(S,'privacy')||boosted(S,'privacy'))factor*=.85;
 if(current(S,'human')||boosted(S,'human'))factor*=.88;
 if(relevant('civil',p)&&(current(S,'civil')||boosted(S,'civil')))factor*=.9;
 return factor;
}
export const civicCyberRisk=S=>(current(S,'privacy')||boosted(S,'privacy')) ? .8 : 1;
export function civicExposure(S){
 const models=(S.models||[]).filter(m=>m.published||S.products.some(p=>p.state==='ativo'&&p.ref==='own:'+m.id));
 return clamp(Math.max(0,...models.map(m=>Math.max(m.pii||0,m.risk||0)),Math.min(1,(S.legal||0)*.4)),0,1);
}
export function dailyCivic(S){
 const d=civicState(S);
 for(const c of d.cases)if(c.status==='pendente'&&c.until<=S.hour)c.status='expirado';
 for(const k of Object.keys(CIVIC_POLICIES))if(current(S,k)){
  const cost=civicCost(S,k);if(!can(S,cost)){d.policies[k]=false;note(S,'alerta',CIVIC_POLICIES[k].n+': suspensa por falta de caixa.','sociedade',{tab:'Debates'});continue;}
  post(S,'social',-cost);
 }
 if(S.hour%168===0){
  if(current(S,'human'))effect(S,'trabalhadores',1.4);
  if(current(S,'provenance'))effect(S,'artistas',1.4);
  if(current(S,'civil')||current(S,'privacy'))effect(S,'reguladores',1.2);
  if(current(S,'science'))effect(S,'pesquisadores',1.4);
 }
 const enforcement=d.cases.some(c=>['privacidade','vigilancia','criadores'].includes(c.topic)&&timeAt(S,c.h)+45*DAY_MS>timeAt(S));
 const exposure=civicExposure(S);
 if(enforcement&&exposure>.45&&timeAt(S)-timeAt(S,d.lastFine)>=90*DAY_MS&&S.models.some(m=>m.published)){
  const mitigation=((current(S,'privacy')||boosted(S,'privacy')) ? .5 : 0)+((current(S,'provenance')||boosted(S,'provenance')) ? .2 : 0);
  const fine=Math.round(3500*exposure*(1-mitigation)*inflation(S)*(1+Math.min(4,(S.stat.users||0)/50000)));
  d.lastFine=S.hour;post(S,'multas',-fine);publicTrust(S,-(1-mitigation));note(S,'alerta','Fiscalização simulada: risco documentado em modelos publicados ou práticas de dados; sanção de US$ '+fine+'. Política reduz impacto, mas não regulariza dados sem autorização.','sociedade',{tab:'Debates'});
 }
}
