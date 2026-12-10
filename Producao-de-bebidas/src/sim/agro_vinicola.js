import {climaDoDia,efeitosDoClima} from './clima_cultivo.js';
import {efeitosCultivoAvancado} from './cultivo_avancado.js';
import {registrarDespesa,registrarProducao} from './relatorios_vinicola.js';
import {custoOperacionalSetor,fatorOperacional} from './verba_setores.js';

const faixa=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
const decimal=n=>Math.round(n*10)/10;
export const CULTURAS_ESTUFA={
  pepino:{nome:'Pepino',custo:19,unidades:16,duracao:90},
  repolho:{nome:'Repolho',custo:22,unidades:15,duracao:105},
  jambu:{nome:'Jambu',custo:25,unidades:17,duracao:113},
};
const climaPorFazenda=new WeakMap();
export function climaDaFazenda(s) {
  const c=climaPorFazenda.get(s);
  if(c&&c.dia===s.dia&&c.nome===s.nome) return c.clima;
  const clima=climaDoDia(s.dia,s.nome);
  climaPorFazenda.set(s,{dia:s.dia,nome:s.nome,clima});
  return clima;
}
export const manejoCampo=(s,id)=>efeitosCultivoAvancado(s,id,{clima:climaDaFazenda(s),sistema:'solo',exposto:true});
const valorVinho=21.8;

export function normalizarAgro(s,salvo={}) {
  s.qualidadeMateria={};
  for(const [id,qtd] of Object.entries(s.materia ?? {})) {
    const saldo=salvo.qualidadeMateria?.[id];
    if(saldo&&qtd>0) s.qualidadeMateria[id]={brix:faixa(saldo.brix,-5*qtd,5*qtd),sensorial:faixa(saldo.sensorial,-24*qtd,24*qtd)};
  }
  const r=salvo.registroSafra;
  s.registroSafra=r&&Number.isFinite(r.dia)&&Object.hasOwn(s.materia,r.bebida)
    ? {dia:faixa(r.dia,1,s.dia),bebida:r.bebida,unidades:faixa(r.unidades,0,100000),brix:Number.isFinite(r.brix)?faixa(r.brix,10,34):null,sensorial:faixa(r.sensorial,-24,24)} : null;
  const p=salvo.cicloEstufa;
  s.cicloEstufa=p&&Object.hasOwn(CULTURAS_ESTUFA,p.id)&&['solo','hidroponia','aeroponia'].includes(p.sistema)
    ? {id:p.id,sistema:p.sistema,trabalho:faixa(p.trabalho,0,CULTURAS_ESTUFA[p.id].duracao),sensorial:faixa(p.sensorial,-24,24)} : null;
}

export function registrarSafra(s,bebida,qtd,e) {
  const ajusteBrix=bebida==='vinho'?decimal(faixa(e.ajusteBrix,-5,5)):0;
  const ajusteSensorial=decimal(faixa(e.ajusteSensorial,-24,24));
  s.registroSafra={dia:s.dia,bebida,unidades:qtd,brix:bebida==='vinho'?decimal(valorVinho+ajusteBrix):null,sensorial:ajusteSensorial};
  return {ajusteBrix,ajusteSensorial};
}

export function receberSafra(s,item) {
  const {bebida,qtd}=item;
  s.materia[bebida]+=qtd;
  if(item.ajusteBrix||item.ajusteSensorial){
    const saldo=(s.qualidadeMateria??={})[bebida]??={brix:0,sensorial:0};
    saldo.brix+=qtd*faixa(item.ajusteBrix,-5,5);
    saldo.sensorial+=qtd*faixa(item.ajusteSensorial,-24,24);
  }
}

export function consumirSafra(s,id,unidades) {
  const qtd=s.materia[id],saldo=s.qualidadeMateria?.[id];
  if(!qtd||!saldo) return {brix:id==='vinho'?valorVinho:null,qualidade:0};
  const parte=faixa(unidades/qtd,0,1);
  const qualidade=saldo.sensorial/qtd;
  const brix=id==='vinho'?decimal(valorVinho+saldo.brix/qtd):null;
  saldo.brix*=1-parte; saldo.sensorial*=1-parte;
  if(parte===1) delete s.qualidadeMateria[id];
  return {brix,qualidade};
}

const fermentar=new Set(['vinho','cerveja','cachaca','hidromel','uisque','vodca','gim']);
export const usaClimaNaFermentacao=id=>fermentar.has(id);
export function ambienteFermentacao(s,clima=climaDaFazenda(s)) {
  const externo=clima.tempMedia;
  const ajuste=efeitosDoClima(clima).tempFermentacaoDelta;
  // Resposta térmica reduzida no interior; um intervalo didático comum, não uma receita.
  const picoCalor=Math.max(0,(clima.maxima??externo)-31)*.25;
  const interno=decimal(21+(Number.isFinite(ajuste)?ajuste:(externo-21)*.42)*.82+picoCalor);
  return {interno,fator:faixa(interno<21?1-(21-interno)*.075:1+Math.min(.16,(interno-21)*.033),.64,1.16),
    penalidade:faixa((interno-23)*.004,0,.024)+faixa((18.5-interno)*.0025,0,.010)};
}
export function atualizarFermentacaoClima(s,dt,clima) {
  const lotes=s.fermentando.concat(s.entregas.filter(e=>!e.entregue&&e.tipo==='fermentando').flatMap(e=>e.itens));
  if(!lotes.length||dt<=0) return;
  const ambiente=ambienteFermentacao(s,clima);
  for(const l of lotes) {
    if(!l.climaAtivo||!Number.isFinite(l.disponivelEm)||l.disponivelEm<=s.tempo-dt) continue;
    const trabalho=Math.min(dt,(l.disponivelEm-s.tempo+dt)/ambiente.fator);
    l.disponivelEm+=trabalho*(1-ambiente.fator);
    l.dia=Math.floor(l.disponivelEm/300)+1;
    l.qualidade=faixa(l.qualidade-ambiente.penalidade*trabalho,35,100);
  }
}

export function plantarEstufa(s,id) {
  const d=Object.hasOwn(CULTURAS_ESTUFA,id)?CULTURAS_ESTUFA[id]:null;
  const {sistema,nutrientes}=s.cultivoAvancado??{};
  const custo=d?custoOperacionalSetor(s,'estufa',d.custo):0;
  if(!d||s.cicloEstufa||!['solo','hidroponia','aeroponia'].includes(sistema)||sistema!=='solo'&&(!nutrientes||nutrientes.sistema!==sistema||nutrientes.validadeDia<=s.dia)||s.caixa<custo) return false;
  s.caixa=Math.round((s.caixa-custo)*100)/100;
  s.despesa=Math.round((s.despesa+custo)*100)/100;
  registrarDespesa(s,'Estufa',`Mudas · ${d.nome}`,custo);
  s.cicloEstufa={id,sistema,trabalho:0,sensorial:0};
  return true;
}
export function estadoCicloEstufa(s,clima=climaDaFazenda(s)) {
  const p=s.cicloEstufa;
  if(!p) return null;
  const d=CULTURAS_ESTUFA[p.id],a=s.cultivoAvancado;
  const nutriente=a?.nutrientes;
  const abastecida=p.sistema==='solo'||nutriente?.sistema===p.sistema&&nutriente.validadeDia>s.dia;
  const e=efeitosCultivoAvancado(s,p.id,{clima,sistema:p.sistema});
  return {...p,...d,abastecida,pronto:p.trabalho>=d.duracao,progresso:faixa(p.trabalho/d.duracao,0,1),
    rendimento:Math.max(1,Math.round(d.unidades*e.multiplicadorRendimento*(1+faixa(p.sensorial,-24,24)*.005)*fatorOperacional(s,'estufa')))};
}
export function atualizarEstufa(s,dt,clima) {
  if(!s.cicloEstufa) return;
  const c=estadoCicloEstufa(s,clima);
  if(c.pronto) return;
  const e=efeitosCultivoAvancado(s,c.id,{clima,sistema:c.sistema});
  const taxa=c.abastecida?1/e.multiplicadorTempo:(c.sistema==='aeroponia'?.24:.44);
  const d=Math.min(c.duracao-c.trabalho,dt*taxa);
  s.cicloEstufa.trabalho+=d;
  s.cicloEstufa.sensorial=faixa(s.cicloEstufa.sensorial+(c.abastecida?e.ajusteSensorial:-16)*(d/c.duracao),-24,24);
}
// Mistura de estoques por média ponderada, sem mudar quantidade/preço dos lotes antigos.
export function injetarQualidade(mapa,id,qtd,media) {
  const ajuste=faixa(media,-24,24)*qtd;
  if(ajuste) mapa[id]=(mapa[id]??0)+ajuste;
}
export function retirarQualidade(mapa,id,total,qtd) {
  const saldo=mapa?.[id]??0;
  if(!saldo||!total) return 0;
  const media=faixa(saldo/total,-24,24);
  if(qtd>=total) delete mapa[id];
  else mapa[id]=saldo*(1-qtd/total);
  return media;
}
export function somarInsumoOficina(f,id,qtd,media) {
  f.ingredientes[id]+=qtd;
  injetarQualidade(f.qualidadeInsumos??={},id,qtd,media);
}
export function colherEstufa(s) {
  const c=estadoCicloEstufa(s);
  const f=s.fermentados?.ingredientes;
  if(!c?.pronto||!Number.isFinite(f?.[c.id])||f[c.id]+c.rendimento>100000) return false;
  somarInsumoOficina(s.fermentados,c.id,c.rendimento,c.sensorial);
  registrarProducao(s,'un.',`Estufa · ${c.nome}`,c.rendimento);
  s.diario.unshift(`Dia ${s.dia} · Estufa: ${c.rendimento} un. de ${c.nome.toLowerCase()} para a oficina.`);
  s.diario.splice(24);
  s.cicloEstufa=null;
  return true;
}
